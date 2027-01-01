import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { Window } from 'happy-dom';
import { performanceFixture } from './report-performance-fixture.mjs';
import { htmlReport, htmlReportPayload } from '../src/report/render.mjs';
import { report, verifyReport } from '../src/report/delivery.mjs';
import { check, recordResult, registerEvidence } from '../src/core/records.mjs';
import type { ConversationView, HtmlPayload } from '../src/contracts/model.mjs';
import { SOURCE_ROOT } from '../src/scripts/toolchain.mjs';

async function fixture(t:TestContext,steps=100){
  const parent=await fs.mkdtemp(path.join(os.tmpdir(),'ego-report-performance-'));
  t.after(async()=>{assert.equal(path.dirname(parent),path.resolve(os.tmpdir()));assert.ok(path.basename(parent).startsWith('ego-report-performance-'));await fs.rm(parent,{recursive:true,force:true});});
  return performanceFixture(path.join(parent,'fixture'),steps);
}
async function reader(t:TestContext,payload:HtmlPayload,hash='#view=scene&case=perf&goal=read',transform?:(html:string)=>string){
  // Only locally built reader code and synthetic data execute here; never feed external HTML.
  const window=new Window({url:'file:///synthetic/report.html'+hash,settings:{enableJavaScriptEvaluation:true,disableJavaScriptFileLoading:true,suppressInsecureJavaScriptEnvironmentWarning:true}});
  t.after(()=>window.happyDOM.close());
  const generated=htmlReport(payload),html=transform?transform(generated):generated,start=html.lastIndexOf('<script>'),end=html.lastIndexOf('</script>');assert.ok(start>0&&end>start);
  window.document.write(html.slice(0,start)+'</body></html>');
  window.eval(`globalThis.reportParses=0;globalThis.imageBlobs=[];const parse=JSON.parse;JSON.parse=function(value,...args){if(typeof value==='string'&&value.includes('"htmlPayloadVersion"'))globalThis.reportParses++;return parse.call(this,value,...args);};URL.createObjectURL=blob=>{globalThis.imageBlobs.push(blob);return 'blob:synthetic-'+globalThis.imageBlobs.length;};URL.revokeObjectURL=()=>{};`);
  window.eval(html.slice(start+8,end));
  await window.happyDOM.waitUntilComplete();
  if(!transform)assert.ok(window.document.querySelector('.goal-workbench'),window.happyDOM.virtualConsolePrinter.readAsString());
  return {window,document:window.document,parses:()=>window.eval('reportParses') as number};
}

test('the shipped reader parses main data once for default Chinese, explicit Chinese and English at 10 and 100 steps',async t=>{
  const en=JSON.parse(await fs.readFile(path.join(SOURCE_ROOT,'examples/presentation-en.json'),'utf8')) as NonNullable<HtmlPayload['report']['presentation']>;
  for(const size of [10,100]){
    const f=await fixture(t,size);
    for(const presentation of [undefined,{language:'zh-CN',messages:{}},en]){
      const data=structuredClone(f.report);if(presentation)data.presentation=presentation;
      const payload=await htmlReportPayload(f.runDir,data),before=JSON.stringify(payload),r=await reader(t,payload);
      assert.equal(r.parses(),1);
      for(const i of [1,Math.floor(size/2),size-1])r.document.querySelectorAll<import('happy-dom').HTMLButtonElement>('[data-step-key]')[i]!.click();
      assert.equal(r.parses(),1);
      assert.equal(r.document.querySelector('.actual-step[aria-current="step"]')?.getAttribute('data-step-key'),'observed/step-'+(size-1));
      assert.ok(r.document.querySelector('.step-proof-header')?.textContent.includes('合成操作 '+size));
      assert.equal(JSON.stringify(payload),before,'Reading must not mutate records or verdicts.');
      assert.equal(r.document.documentElement.lang,presentation?.language??'zh-CN');
    }
  }
});

test('step and proof switching preserve unrelated DOM; original records render once on demand and restore after route changes',async t=>{
  const f=await fixture(t),payload=await htmlReportPayload(f.runDir,f.report),r=await reader(t,payload),d=r.document;
  const records=d.querySelector<import('happy-dom').HTMLDetailsElement>('.goal-records')!,nav=d.querySelector('#case-list'),overview=d.querySelector('.goal-overview'),steps=d.querySelector('.actual-step-list'),panel=d.querySelector('.step-proof-panel');
  assert.equal(records.children.length,1);assert.equal(records.querySelectorAll('img').length,0);
  assert.equal(d.querySelectorAll('#detail img').length,1);
  records.open=true;records.dispatchEvent(new r.window.Event('toggle'));
  assert.equal(records.dataset.lazyLoaded,'true');assert.ok(records.textContent.includes('Synthetic input 99'));
  const first=records.querySelector('.goal-judgment');assert.ok(first);
  records.open=false;records.dispatchEvent(new r.window.Event('toggle'));records.open=true;records.dispatchEvent(new r.window.Event('toggle'));
  assert.equal(records.querySelector('.goal-judgment'),first);
  const history=records.querySelector<import('happy-dom').HTMLDetailsElement>('[data-history-operation] details[data-lazy-section]')!;
  assert.equal(history.children.length,1);history.open=true;history.dispatchEvent(new r.window.Event('toggle'));assert.ok(history.textContent.includes('Synthetic input 99'));
  steps!.scrollTop=123;
  d.querySelectorAll<import('happy-dom').HTMLButtonElement>('[data-step-key]')[50]!.click();
  assert.equal(d.querySelector('#case-list'),nav);assert.equal(d.querySelector('.goal-overview'),overview);assert.equal(d.querySelector('.actual-step-list'),steps);assert.equal(d.querySelector('.step-proof-panel'),panel);assert.equal(steps!.scrollTop,123);
  assert.equal(d.querySelector('.goal-records'),records);assert.equal(records.querySelector('.goal-judgment'),first);assert.equal(records.open,true);
  const header=d.querySelector('.step-proof-header'),input=d.querySelector('.step-conversation-summary'),stage=d.querySelector('.proof-stage');
  const inputDetails=d.querySelector<import('happy-dom').HTMLDetailsElement>('[aria-label="本步输入与回复"] details')!;
  inputDetails.open=true;inputDetails.dispatchEvent(new r.window.Event('toggle'));
  d.querySelectorAll<import('happy-dom').HTMLButtonElement>('[data-proof-id]')[1]!.click();
  assert.equal(d.querySelector('.step-proof-header'),header);assert.equal(d.querySelector('.step-conversation-summary'),input);assert.equal(d.querySelector('.proof-stage'),stage);
  assert.equal(d.querySelector('[data-proof-id][aria-selected="true"]')?.getAttribute('data-proof-id'),f.evidenceIds[1]);
  assert.equal(d.querySelector('.proof-stage [data-evidence-card]')?.getAttribute('data-evidence-card'),f.evidenceIds[1]);
  assert.equal(r.parses(),1);assert.ok(r.window.eval('imageBlobs.length')<=3);
  // A full filter render must materialize restored open disclosures, including nested history.
  const filter=d.querySelector<import('happy-dom').HTMLSelectElement>('#status-filter')!;filter.value='inconclusive';filter.dispatchEvent(new r.window.Event('change'));
  const restored=d.querySelector<import('happy-dom').HTMLDetailsElement>('.goal-records')!;
  assert.equal(restored.open,true);assert.equal(restored.dataset.lazyLoaded,'true');assert.ok(restored.textContent.includes('Synthetic input 99'));
  assert.equal(restored.querySelector<import('happy-dom').HTMLDetailsElement>('[data-history-operation] details[data-lazy-section]')?.open,true);
  assert.equal(d.querySelector<import('happy-dom').HTMLDetailsElement>('[aria-label="本步输入与回复"] details')?.open,true);
});

test('invalid embedded JSON is parsed once and remains an explicit reader error',async t=>{
  const f=await fixture(t,10),payload=await htmlReportPayload(f.runDir,f.report);
  const r=await reader(t,payload,undefined,html=>html.replace(/(<script id="report-data"[^>]*>)[\s\S]*?(<\/script>)/,'$1{"htmlPayloadVersion":9,invalid}$2'));
  assert.equal(r.parses(),1);assert.ok(r.document.querySelector('#detail .error'));assert.equal(r.document.querySelector('.goal-workbench'),null);
});

test('bundle images use safe relative attachments, inline bytes stay portable, and attachment verification catches tampering',async t=>{
  const f=await fixture(t,10),inline=await htmlReportPayload(f.runDir,f.report),bundle=await htmlReportPayload(f.runDir,f.report,{mode:'bundle'});
  assert.equal(inline.delivery.complete,true);assert.equal(bundle.delivery.complete,true);
  for(const a of Object.values(bundle.assets)){assert.equal(a.data,undefined);assert.match(a.attachmentPath!,/^attachments\/[a-f0-9]{64}\.png$/);}
  assert.ok(Object.values(inline.assets).every(a=>a.data?.startsWith('data:image/png;base64,')));
  assert.ok(Buffer.byteLength(htmlReport(bundle))<Buffer.byteLength(htmlReport(inline)));
  const r=await reader(t,bundle),img=r.document.querySelector('.proof-stage img')!;assert.match(img.getAttribute('src')!,/^attachments\//);assert.equal(r.window.eval('imageBlobs.length'),0);
  const bad=structuredClone(bundle);for(const a of Object.values(bad.assets))a.attachmentPath='https://example.com/tracker.png';
  const rejected=await reader(t,bad);assert.equal(rejected.document.querySelectorAll('.proof-stage img').length,0);
  const dir=path.join(f.root,'bundle');await fs.mkdir(dir);await report(f.runDir,{outputDir:dir,deliveryMode:'bundle'});
  assert.equal((await verifyReport(f.runDir,dir)).filesVerified,true);
  const name=Object.values(bundle.assets)[0]!.attachmentPath!;await fs.appendFile(path.join(dir,name),'tampered');
  await assert.rejects(verifyReport(f.runDir,dir),/attachment hash/);
});

test('grouped navigation intersects defect filters without exposing the category in goal details', async t => {
  const f = await fixture(t, 3), data = structuredClone(f.report);
  const original = data.cases[0]!, originalGoal = original.goals[0]!;
  original.assessments[0]!.status = 'violation';
  original.assessments[0]!.defectArea = 'frontend';
  const second = { ...structuredClone(original), id: 'second', title: 'Synthetic second case', observations: [], entries: [] };
  second.goals[0]!.pointId = 'SYNTHETIC-TP-000002';
  second.assessments[0]!.defectArea = 'backend';
  second.assessments[0]!.observationIds = [];
  const third = { ...structuredClone(second), id: 'third' };
  third.goals[0]!.pointId = 'SYNTHETIC-TP-000003';
  delete third.assessments[0]!.defectArea;
  data.cases.push(second, third);
  data.caseCount = data.goalCount = 3;
  data.counts = { ...data.counts, inconclusive: 0, violation: 3 };
  data.grouping = {
    scenes: [
      { id: 'shared', title: 'Synthetic shared scene', pointIds: [originalGoal.pointId, second.goals[0]!.pointId] },
      { id: 'other', title: 'Synthetic other scene', pointIds: [third.goals[0]!.pointId] },
    ],
    modules: [
      { id: 'search', title: 'Synthetic navigation module', sceneIds: ['shared'] },
      { id: 'more', title: 'Synthetic other module', sceneIds: ['other'] },
    ],
  };
  const overview = await reader(t, await htmlReportPayload(f.runDir, data), '#view=overview&status=violation', html => html);
  const table = overview.document.querySelector('.scene-overview-table')!;
  assert.ok(table);
  assert.equal(overview.document.querySelectorAll('#detail table').length, 1);
  assert.equal(table.querySelectorAll('thead tr').length, 1);
  assert.equal(table.querySelectorAll('tbody').length, 2);
  const columns = table.querySelectorAll('thead th').length;
  for (const group of table.querySelectorAll('th[scope="rowgroup"]')) assert.equal(group.getAttribute('colspan'), String(columns));
  for (const row of table.querySelectorAll('tbody tr:not(.overview-group)')) assert.equal(row.children.length, columns);
  const metricHeaders = table.querySelectorAll('thead th.num');
  assert.equal(metricHeaders.length, columns - 1);
  for (const cell of [...metricHeaders, ...table.querySelectorAll('tbody td.num')]) {
    assert.equal(overview.window.getComputedStyle(cell).textAlign, 'center', cell.textContent);
  }
  for (const header of metricHeaders) assert.equal(overview.window.getComputedStyle(header).whiteSpace, 'normal', header.textContent);
  assert.equal(overview.window.getComputedStyle(table.querySelector('thead th')!).textAlign, 'left');
  const r = await reader(t, await htmlReportPayload(f.runDir, data)), d = r.document;
  assert.equal(d.querySelectorAll('#case-list [data-report-module]').length, 2);
  assert.equal(d.querySelectorAll('#case-list [data-case="scene:shared"] .goal-row').length, 2);
  const filter = d.querySelector<import('happy-dom').HTMLSelectElement>('#defect-filter')!;
  filter.value = 'backend';
  filter.dispatchEvent(new r.window.Event('change'));
  assert.equal(d.querySelectorAll('#case-list [data-report-module]').length, 1);
  assert.equal(d.querySelector('#case-list .goal-row')?.getAttribute('data-case-id'), 'second');
  assert.equal(d.querySelectorAll('#case-list .goal-row').length, 1);
  assert.equal(d.querySelector('.goal-workbench')?.getAttribute('data-owner-case'), 'perf');
  const raw = d.querySelector<import('happy-dom').HTMLDetailsElement>('.goal-records')!;
  raw.open = true;
  raw.dispatchEvent(new r.window.Event('toggle'));
  assert.doesNotMatch(d.querySelector('#detail')!.textContent, /defectArea|前后端共同/);
  filter.value = 'undetermined';
  filter.dispatchEvent(new r.window.Event('change'));
  assert.equal(d.querySelector('#case-list .goal-row')?.getAttribute('data-case-id'), 'third');
  const status = d.querySelector<import('happy-dom').HTMLSelectElement>('#status-filter')!;
  status.value = 'verified';
  status.dispatchEvent(new r.window.Event('change'));
  assert.equal(d.querySelectorAll('#case-list .goal-row').length, 0);
});

test('the task index groups the same real conversation across steps and opens the linked message', async t => {
  const f = await fixture(t, 3), payload = await htmlReportPayload(f.runDir, f.report);
  const view = (id: string, taskId: string, msg: string): ConversationView => ({
    id, caseId: 'perf', retrospective: false, limitations: [], actions: [], sources: [],
    artifact: { conversationVersion: 1, id: taskId, title: taskId, limitations: [], messages: [{
      id: msg, role: 'user', format: 'text', content: 'Synthetic ' + msg,
      presentation: 'verbatim', completeness: 'complete', state: 'final', completionBasis: 'Synthetic only',
      sourceRefs: [{ sourceId: 'synthetic' }], limitations: [],
    }] },
  });
  payload.conversations = {
    one: view('one', 'same-task', 'first'),
    two: view('two', 'same-task', 'second'),
    three: view('three', 'another-task', 'third'),
  };
  const steps = payload.report.cases[0]!.observations[0]!.actions!;
  steps[0]!.conversations = [{ evidenceId: 'one', messageIds: ['first'] }];
  steps[1]!.conversations = [{ evidenceId: 'two', messageIds: ['second'] }];
  steps[2]!.conversations = [{ evidenceId: 'three', messageIds: ['third'] }];
  const r = await reader(t, payload), d = r.document;
  assert.equal(d.querySelectorAll('.conversation-task').length, 2);
  assert.equal(d.querySelectorAll('[data-conversation-task="same-task"] button').length, 2);
  d.querySelector<import('happy-dom').HTMLButtonElement>('[data-conversation-task="same-task"] [data-conversation="two"]')!.click();
  assert.equal(d.querySelector('.actual-step[aria-current="step"]')?.getAttribute('data-step-key'), 'observed/step-1');
  assert.equal(d.querySelector('#conversation-dialog [data-conversation-message="second"]')?.classList.contains('is-selected'), true);
});

test('registered interface evidence has a dedicated proof tab and renders the retained response', async t => {
  const f = await fixture(t, 3), sourceFile = path.join(f.root, 'synthetic-network.json');
  const identity = { captureId: 'synthetic', requestKey: 'synthetic-request', method: 'GET', path: '/synthetic/items' };
  await fs.writeFile(sourceFile, JSON.stringify({
    kind: 'network-evidence-export',
    events: [
      { ...identity, seq: 1, kind: 'request' },
      { ...identity, seq: 2, kind: 'response', status: 200 },
      { ...identity, seq: 3, kind: 'response-body', status: 200, bodyPreview: { data: '{"items":["synthetic-item"]}' } },
      { ...identity, seq: 4, kind: 'request-end', status: 200 },
    ],
    source: { coverage: [{ gaps: 1 }] },
  }));
  const receipt = await registerEvidence({ runDir: f.runDir, request: {
    schemaVersion: 9, operationId: 'synthetic-network-proof', expectedRevision: 3, caseId: 'perf',
    sourceFile, kind: 'tool_receipt', source: 'Synthetic captured evidence', description: 'Synthetic interface observation',
  }});
  const evidenceIds = [receipt.evidenceId];
  await recordResult({ runDir: f.runDir, request: {
    schemaVersion: 9, operationId: 'synthetic-network-reading', expectedRevision: 1, caseId: 'perf', mode: 'final',
    record: {
      observations: [{ id: 'network', summary: 'Synthetic interface response', coveredRefs: ['step:inspect'], evidenceIds,
        actions: [{ id: 'read-network', description: 'Read the retained synthetic response', planRefs: [], evidenceIds }] }],
      assessments: [{ goalId: 'read', status: 'inconclusive', rationale: 'Synthetic outcome', observationIds: ['network'], gaps: ['Engineering fixture'] }],
    },
  }});
  const retained = await check(f.runDir), { document } = await reader(t, await htmlReportPayload(f.runDir, retained));
  assert.match(document.querySelector('.proof-tabs')!.textContent, /接口响应/);
  assert.equal(document.querySelectorAll('.proof-stage .request-record').length, 1);
  assert.match(document.querySelector('.proof-stage .request-record')!.textContent, /HTTP 200.*synthetic-item/s);
  assert.match(document.querySelector('.proof-stage .request-summary')!.textContent, /覆盖缺口/);
});

test('blocked has a distinct color and all status controls share the selected filter', async t => {
  const f = await fixture(t,1);
  const payload=await htmlReportPayload(f.runDir,f.report);
  const r=await reader(t,payload,'#view=overview&status=inconclusive',html=>html);
  const d=r.document;
  type Button = import('happy-dom').HTMLButtonElement;
  const buttons=Array.from(d.querySelectorAll<Button>('#summary [data-stat]'));
  const filter=d.querySelector<import('happy-dom').HTMLSelectElement>('#status-filter')!;
  const blocked=buttons.find(button=>button.dataset.stat==='blocked')!;
  const count=d.querySelector('.scene-overview-table td .status-blocked')!;
  const unknown=buttons.find(button=>button.dataset.stat==='inconclusive')!;
  const reset=d.querySelector<Button>('#reset')!;
  function selected(value:string){
    assert.equal(filter.value,value);
    for(const button of buttons)assert.equal(button.getAttribute('aria-pressed'),String(button.dataset.stat===value));
  }

  selected('inconclusive');
  for(const theme of 'ABCDEFGH'){
    d.documentElement.dataset.theme=theme;
    const light='ABCD'.includes(theme);
    const palette=light?['#e4daed','#554067']:['#44374e','#e4d1ee'];
    const top=r.window.getComputedStyle(blocked),cell=r.window.getComputedStyle(count);
    assert.deepEqual([top.backgroundColor,top.color],palette,theme+' filter');
    assert.deepEqual([cell.backgroundColor,cell.color],palette,theme+' count');
    assert.equal(r.window.getComputedStyle(unknown).backgroundColor,light?'#e8ddbd':'#493d26');
    assert.equal(top.borderTopColor,r.window.getComputedStyle(reset).borderTopColor);
    assert.ok(!parseFloat(cell.borderTopWidth));
  }
  for(const button of buttons){
    button.click();
    selected(button.dataset.stat!);
    assert.equal(r.window.getComputedStyle(button).boxShadow,'none');
    assert.match(r.window.getComputedStyle(button.querySelector('span')!).textDecoration,/underline/);
  }
  blocked.click();selected('blocked');
  assert.equal(r.window.getComputedStyle(blocked).borderTopColor,r.window.getComputedStyle(reset).borderTopColor);
  assert.equal(d.querySelectorAll('.scene-overview-table').length,0);
  filter.value='inconclusive';
  filter.dispatchEvent(new r.window.Event('change',{bubbles:true}));
  selected('inconclusive');
  assert.ok(d.querySelector('.scene-overview-table'));
  reset.click();
  selected('all');
});

test('five business states stay distinct from pending targets, documented deferrals and recorded attempts',async t=>{
  const f=await fixture(t,1);
  const data=structuredClone(f.report);
  const c=data.cases[0]!,original=c.goals[0]!,first=c.observations[0]!,assessment=c.assessments[0]!;
  const pending={...original,id:'awaiting',pointId:'TP-PENDING',title:'Awaiting independent readback'};
  const held={...original,id:'later',pointId:'TP-LATER',title:'Requires a second account'};
  c.goals.push(pending,held);c.missingGoalIds.push(pending.id,held.id);
  data.goalCount=3;data.assessmentComplete=false;
  const binding=data.regressionBinding as {selection:{selectedPointIds:string[]};deferred:{pointId:string;reason:string}[]};
  binding.selection.selectedPointIds=[original.pointId,pending.pointId,held.pointId];
  binding.deferred=[{pointId:held.pointId,reason:'Waiting for the approved account'}];
  const attempt={...first,id:'attempt-only',actions:[{id:'observe-response',description:'Read the synthetic response',planRefs:[],evidenceIds:[f.evidenceIds[1]!]}],evidenceIds:[f.evidenceIds[1]!]};
  c.observations.push(attempt);
  c.entries.push({...c.entries[0]!,mode:'attempt',operationId:'try-awaiting',record:{
    assessments:[{...assessment,goalId:pending.id,observationIds:[attempt.id]}],observations:[attempt]
  }});
  const payload=await htmlReportPayload(f.runDir,data);
  const page=await reader(t,payload,'#view=scene&case=perf&goal=awaiting&status=obsolete-filter');
  const d=page.document,filter=d.querySelector<import('happy-dom').HTMLSelectElement>('#status-filter')!;
  const states=['violation','blocked','inconclusive','not_tested','verified'];
  assert.deepEqual(Array.from(filter.options).map(s=>s.value),['all',...states]);
  assert.deepEqual(Array.from(d.querySelectorAll<import('happy-dom').HTMLElement>('#summary [data-stat]')).map(e=>e.dataset.stat),states);
  assert.equal(filter.value,'all');
  const warning=d.querySelector('#recording-warning')!;
  assert.equal(warning.hasAttribute('hidden'),false);
  assert.match(warning.textContent,/本轮 3 项，已交代 2 项/);
  assert.deepEqual(Array.from(warning.querySelectorAll('li')).map(e=>e.textContent),[pending.pointId+' · '+pending.title]);
  assert.equal(d.querySelector('.goal-heading .badge'),null);
  assert.match(d.querySelector('.goal-description')!.textContent,/本轮进度.*待补结论/);
  assert.deepEqual(Array.from(d.querySelectorAll('.actual-step')).map(e=>e.getAttribute('data-step-key')),['attempt-only/observe-response']);
  assert.equal(d.querySelector('.proof-stage [data-image]')?.getAttribute('data-image'),f.evidenceIds[1]);
  assert.ok(d.querySelector('#case-list [data-goal-id="awaiting"]'));
  filter.value='inconclusive';filter.dispatchEvent(new page.window.Event('change',{bubbles:true}));
  assert.equal(d.querySelector('#case-list [data-goal-id="awaiting"]'),null);
  assert.equal(d.querySelector('#case-list [data-goal-id="later"]'),null);
  assert.ok(d.querySelector('#case-list [data-goal-id="read"]'));
  d.querySelector<import('happy-dom').HTMLButtonElement>('#reset')!.click();
  assert.equal(d.querySelectorAll('.scene-overview-table thead th').length,7);
  const deferred=await reader(t,payload,'#view=scene&case=perf&goal=later');
  assert.match(deferred.document.querySelector('.goal-description')!.textContent,/本轮暂缓.*Waiting for the approved account/);
  assert.equal(deferred.document.querySelector('.goal-heading .badge'),null);
  assert.equal(deferred.document.querySelector('.goal-workbench [data-image]'),null);
  const deferredSteps=deferred.document.querySelector('.actual-step-list')!;
  assert.equal(deferredSteps.querySelectorAll('.actual-step').length,0);
  assert.match(deferredSteps.querySelector('h3')!.textContent!,/^实际操作步骤计划 1 步$/);
  assert.ok(deferredSteps.textContent!.includes('没有留存逐步动作；不会把冻结计划补成已执行步骤。'));
});
