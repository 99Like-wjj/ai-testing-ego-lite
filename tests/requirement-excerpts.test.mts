import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Window } from 'happy-dom';
import { caseOf, fixture, record, untested, writeJSON } from './goals-fixture.mjs';
import { startSyntheticRun } from './synthetic-cases.mjs';
import { readCasesFile, saveCases } from '../src/core/case-versions.mjs';
import { hash } from '../src/core/common.mjs';
import { check } from '../src/core/records.mjs';
import { report, validateReportContext, verifyReport } from '../src/report/delivery.mjs';
import { renderCases, verifyCaseDocuments } from '../src/report/case-reader.mjs';

async function openReader(t: TestContext, file: string, fragment: string) {
  const window = new Window({ url: 'file:///synthetic/reader.html' + fragment, settings: {
    enableJavaScriptEvaluation: true, disableJavaScriptFileLoading: true, suppressInsecureJavaScriptEnvironmentWarning: true,
  }});
  t.after(() => window.happyDOM.close());
  const html = await fs.readFile(file, 'utf8');
  const script = html.lastIndexOf('<script>');
  assert.ok(script > 0);
  window.document.write(html.slice(0, script) + '</body></html>');
  window.eval(html.slice(script + '<script>'.length, html.lastIndexOf('</script>')));
  await window.happyDOM.waitUntilComplete();
  return window.document;
}

test('a frozen verbatim passage stays exact and appears immediately after the goal expectation', async t => {
  const run = await fixture(t, [caseOf()]);
  const original = await readCasesFile(run.casesFile);
  const file = path.join(run.root, 'requirement.txt');
  const excerpt = '<b>购物车</b> & 小计\r\n  保留第二行。';
  const expected = '显示 <b>购物车</b> & 合计。\n刷新后结果一致。';
  const doc = '\ufeff合成规则\r\n🛒 ' + excerpt + '\r\n其他内容';
  await fs.writeFile(file, doc, 'utf8');
  const reference = {
    id: 'verbatim-cart', locator: 'Synthetic requirement § cart', file, sha256: hash(Buffer.from(doc)), excerpt,
    limitations: [], verbatim: { line: 2, column: 3 },
  };
  const cases = original.baseline.cases.map(c => ({ ...c, goals: c.goals.map(g =>
    g.id === 'saved' ? { ...g, expected, basis: { ...g.basis, sourceRefIds: [reference.id] } } : g) }));
  const request = {
    schemaVersion: 9, expectedVersion: 1, previousSha256: original.ref.sha256,
    project: original.baseline.project, pointPrefix: original.baseline.pointPrefix,
    reason: 'Add a synthetic verbatim passage.', cases, sources: [reference], coverage: [],
  };
  await assert.rejects(saveCases({ workDir: run.projectDir, request: {
    ...request, sources: [{ ...reference, excerpt: excerpt.replace('&', '和') }],
  } }), /does not match the source/);
  const saved = await saveCases({ workDir: run.projectDir, request });
  const caseDir = path.join(run.root, 'case exports');
  const rendered = await renderCases({ casesFile: saved.file, outputDir: caseDir });
  assert.equal((await verifyCaseDocuments({ casesFile: saved.file, outputDir: caseDir })).filesVerified, true);
  const pointId = saved.pointIds.find(p => p.goalId === 'saved')!.pointId;
  const caseDocument = await openReader(t, rendered.html, '#point=' + pointId);
  const section = caseDocument.querySelector('.requirement-excerpts');
  const caseExpectation = section?.previousElementSibling;
  assert.equal(caseExpectation?.className, 'goal-expected');
  assert.equal(caseExpectation?.querySelector('strong')?.textContent, '预期结果');
  assert.equal(caseExpectation?.querySelector('p')?.textContent, expected);
  assert.equal(caseExpectation?.querySelector('b'), null);
  assert.equal(section?.querySelector('h3')?.textContent, '需求原文');
  assert.equal(section?.querySelector('blockquote')?.textContent, excerpt);
  assert.equal(section?.querySelector('blockquote b'), null);

  const runDir = path.join(run.root, 'frozen excerpt run');
  await startSyntheticRun({ projectDir: run.projectDir, casesFile: saved.file, outputDir: runDir });
  const reportDir = path.join(run.root, 'frozen excerpt report');
  await fs.mkdir(reportDir);
  const generated = await report(runDir, { outputDir: reportDir });
  assert.equal((await verifyReport(runDir, reportDir)).filesVerified, true);
  const reportDocument = await openReader(t, generated.reportHtml, '#view=scene&case=one&goal=saved');
  const renderedQuote = reportDocument.querySelector('.goal-workbench .requirement-excerpts');
  assert.equal(renderedQuote?.previousElementSibling?.outerHTML, caseExpectation?.outerHTML);
  assert.equal(renderedQuote?.querySelector('blockquote')?.textContent, excerpt);
  const otherGoal = reportDocument.querySelector<import('happy-dom').HTMLButtonElement>('.goal-switcher [data-goal-id="capacity"]');
  assert.ok(otherGoal);
  otherGoal.click();
  assert.equal(reportDocument.querySelector('.goal-workbench .requirement-excerpts'), null);
});

test('retrospective excerpts require the original text at an existing goal and leave the verdict intact', async t => {
  const run = await fixture(t, [caseOf()]);
  await record(run, untested('saved'));
  const before = await check(run.runDir);
  const text = '范围包括结束日期当天。';
  const file = path.join(run.root, 'date-rule.txt');
  await fs.writeFile(file, text);
  const citation = {
    caseId: 'one', goalId: 'saved', sourceLabel: 'Synthetic source', locator: 'Date rule',
    verbatim: { line: 1, column: 1 }, excerpt: text,
  };
  const context = {
    schemaVersion: 9, kind: 'retrospective', summary: 'Synthetic source reading.', limitations: ['Synthetic fixture.'],
    sources: [{ label: citation.sourceLabel, file, sha256: hash(Buffer.from(text)) }],
    supplementalCaseIds: [], requirementExcerpts: [citation],
  };
  await assert.rejects(validateReportContext({ ...context, requirementExcerpts: [{ ...citation, goalId: 'other' }] }, before), /current goal/);
  await assert.rejects(validateReportContext({
    ...context, requirementExcerpts: [{ ...citation, verbatim: { line: 1, column: 2 } }],
  }, before), /does not match/);
  const contextFile = path.join(run.root, 'report-context.json');
  const reportDir = path.join(run.root, 'retrospective report');
  await writeJSON(contextFile, context);
  await fs.mkdir(reportDir);
  const rendered = await report(run.runDir, { outputDir: reportDir, contextFile });
  assert.equal((await verifyReport(run.runDir, reportDir)).filesVerified, true);
  const result = JSON.parse(await fs.readFile(rendered.reportJson, 'utf8'));
  assert.deepEqual(result.counts, before.counts);
  assert.deepEqual(result.cases, before.cases);
  const document = await openReader(t, rendered.reportHtml, '#view=scene&case=one&goal=saved');
  assert.equal(document.querySelector('.requirement-excerpts blockquote')?.textContent, text);
  assert.match(document.querySelector('.goal-overview')?.textContent ?? '', /未测试/);
});
