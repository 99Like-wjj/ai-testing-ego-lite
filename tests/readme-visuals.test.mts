import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { SOURCE_ROOT } from '../src/scripts/ego.mjs';

test('both READMEs retain the documented visual sections and historical navigation', async () => {
  for (const [file, suffix, history] of [['README.md', '.zh-CN', 'docs/version-history.md'], ['README.en.md', '', 'docs/version-history.en.md']] as const) {
    const text = await fs.readFile(path.join(SOURCE_ROOT, file), 'utf8');
    for (const name of ['design-philosophy', 'hero', 'readme-version-history', 'workflow', 'parallel']) {
      const pattern = new RegExp('docs/images/' + name + suffix.replaceAll('.', '\\.') + '\\.(?:png|svg)');
      const match = text.match(pattern);
      assert.ok(match, `${file}: missing ${name} diagram reference`);
      assert.ok((await fs.stat(path.join(SOURCE_ROOT, match[0]))).size > 0);
    }
    assert.ok(text.includes(history), `${file}: missing full version history`);
    assert.ok(text.includes('docs/requirements.md'), `${file}: missing historical requirements`);
    assert.ok(text.includes('docs/rename-upgrade.md'), `${file}: missing upgrade guidance`);
  }
});

test('README timeline matches the stable release while retaining three previous versions', async () => {
  const pkg = JSON.parse(await fs.readFile(path.join(SOURCE_ROOT, 'package.json'), 'utf8')) as { version: string };
  for (const suffix of ['', '.zh-CN']) {
    const svg = await fs.readFile(path.join(SOURCE_ROOT, `docs/images/readme-version-history${suffix}.svg`), 'utf8');
    const versions = [...svg.matchAll(/>v(\d+\.\d+\.\d+)</g)].map(m => m[1]);
    assert.equal(versions.length, 4);
    assert.equal(new Set(versions).size, 4);
    const readme = await fs.readFile(path.join(SOURCE_ROOT, suffix ? 'README.md' : 'README.en.md'), 'utf8');
    const stable = readme.match(/releases\/tag\/v(\d+\.\d+\.\d+)/)?.[1];
    assert.ok(stable, 'README must identify its last stable release');
    const version = pkg.version.split('-')[0];
    assert.equal(versions[0], version);
    assert.match(svg, /STABLE RELEASE|RELEASED|正式发布/);
    if (pkg.version.includes('-')) {
      assert.ok(readme.includes(pkg.version));
      assert.equal(versions[1], stable);
      assert.match(svg.slice(svg.indexOf('>v' + version + '<'), svg.indexOf('>v' + stable + '<')), /PENDING REVIEW|待审核/);
    } else {
      assert.equal(stable, pkg.version);
      assert.doesNotMatch(svg, /PENDING REVIEW|待审核/);
    }
    assert.ok((await fs.stat(path.join(SOURCE_ROOT, `docs/images/version-history${suffix}.svg`))).size > 0);
  }
});

 test('current illustrations explain report and regression boundaries in both languages', async () => {
  for (const suffix of ['', '.zh-CN']) {
    const read = (name: string) => fs.readFile(path.join(SOURCE_ROOT, `docs/images/${name}${suffix}.svg`), 'utf8');
    assert.match(await read('hero'), /ai-testing-ego-lite/);
    assert.doesNotMatch(await read('hero'), /STABLE RELEASE|正式版本|0\.2\.2/);
    assert.match(await read('workflow'), /blocked|阻塞/);
    assert.match(await read('workflow'), /whole scenarios|整条场景/);
    assert.match(await read('workflow'), /not automatically replayed|不自动重放/);
    assert.match(await read('result-specimen'), /NOT A REAL REPORT SCREENSHOT|非真实报告截图/);
    assert.match(await read('result-specimen'), /ACTUAL STEPS|实际步骤/);
    assert.match(await read('result-specimen'), /Requirement excerpt|需求原文/);
    assert.match(await read('result-specimen'), /never rewrite business outcomes|不改写业务五态/);
  }
});

test('feedback follows all project sections and precedes the final license in both READMEs', async () => {
  for (const [file, contact, license] of [['README.md', '问题反馈与联系', '许可证'], ['README.en.md', 'Feedback and contact', 'License']] as const) {
    const content = await fs.readFile(path.join(SOURCE_ROOT, file), 'utf8');
    const headings = [...content.matchAll(/^## (.+)$/gm)].map(match => match[1]);
    assert.deepEqual(headings.slice(-2), [contact, license]);
    assert.ok(content.includes('docs/images/wechat-contact-qr.png'));
    assert.ok(content.includes('https://github.com/99Like-wjj/ai-testing-ego-lite/issues'));
  }
});

test('README introduces only the latest documented version while retaining prior-version history elsewhere', async () => {
  for (const [readme, history, pattern, detail] of [
    ['README.md', 'docs/version-history.md', /^## (\d+\.\d+\.\d+) 做了什么$/gm, '### 0.1.6 能力补充与验证依据'],
    ['README.en.md', 'docs/version-history.en.md', /^## What changed in (\d+\.\d+\.\d+)$/gm, '### v0.1.6 detailed capabilities and validation sources']
  ] as const) {
    const current = await fs.readFile(path.join(SOURCE_ROOT, readme), 'utf8');
    const previous = await fs.readFile(path.join(SOURCE_ROOT, history), 'utf8');
    const latest = previous.match(/^## v(\d+\.\d+\.\d+) /m)?.[1];
    assert.ok(latest, history + ': missing latest documented version');
    assert.deepEqual([...current.matchAll(pattern)].map(match => match[1]), [latest], `${readme}: only latest-version introduction is allowed`);
    assert.ok(current.includes(history), `${readme}: retain full history navigation`);
    assert.match(previous, /^## v0\.1\.7 /m);
    assert.ok(previous.includes(detail));
    for (const topic of ['v0.1.6-development-validation.md', 'v0.1.6-goal-assessment-validation.md', 'v0.1.6-network-validation.md', 'v0.1.6-cross-host-integration.md']) assert.ok(previous.includes(topic));
  }
});

test('version history pages and diagrams list developed versions newest first, excluding planning', async () => {
  for (const suffix of ['', '.zh-CN']) {
    const full = await fs.readFile(path.join(SOURCE_ROOT, `docs/images/version-history${suffix}.svg`), 'utf8');
    const recent = await fs.readFile(path.join(SOURCE_ROOT, `docs/images/readme-version-history${suffix}.svg`), 'utf8');
    const versions = (svg: string) => [...svg.matchAll(/>v(\d+\.\d+\.\d+)</g)].map(match => match[1]);
    assert.deepEqual(versions(full), ['0.2.5', '0.2.4', '0.2.3', '0.2.2', '0.2.1', '0.1.9', '0.1.8', '0.1.7', '0.1.6', '0.1.5', '0.1.4', '0.1.3', '0.1.2']);
    assert.deepEqual(versions(recent), ['0.2.5', '0.2.4', '0.2.3', '0.2.2']);
    const page = await fs.readFile(path.join(SOURCE_ROOT, suffix ? 'docs/version-history.md' : 'docs/version-history.en.md'), 'utf8');
    assert.deepEqual([...page.matchAll(/^## v(\d+\.\d+\.\d+)/gm)].map(match => match[1]), ['0.2.5', '0.2.4', '0.2.3', '0.2.2', '0.2.1', '0.1.9', '0.1.8', '0.1.7', '0.1.6', '0.1.5']);
    assert.match(page,/0\.1\.8.*(?:正式版本|Stable release)/);
  }
});

test('approved philosophy precedes version details and architecture visuals remain available', async () => {
  for (const [readme, philosophy, version, architecture, suffix] of [
    ['README.md', '## 设计理念：AI 主导，工具提供能力', '## 当前版本', 'docs/architecture.md', '.zh-CN'],
    ['README.en.md', '## Design philosophy: AI leads, tools provide capabilities', '## Current version', 'docs/architecture.en.md', '']
  ] as const) {
    const page = await fs.readFile(path.join(SOURCE_ROOT, readme), 'utf8');
    assert.equal(page.split(philosophy).length - 1, 1);
    assert.ok(page.indexOf(philosophy) < page.indexOf(version));
    assert.ok(page.includes(`docs/images/design-philosophy${suffix}.png`));
    assert.ok(!page.includes(`docs/images/architecture${suffix}.png`));
    const architectureText = await fs.readFile(path.join(SOURCE_ROOT, architecture), 'utf8');
    assert.ok(architectureText.includes(`images/architecture${suffix}.png`));
    assert.ok((await fs.stat(path.join(SOURCE_ROOT, `docs/images/architecture${suffix}.png`))).size > 0);
    const diagram = await fs.readFile(path.join(SOURCE_ROOT, `docs/images/design-philosophy${suffix}.svg`), 'utf8');
    assert.match(diagram, /AI leads|AI 主导/);
    assert.match(diagram, /Authorization|授权边界/);
    assert.match(diagram, /No fixed business decision tree|不把业务测试写成固定决策树/);
  }
});

const realExamples = ['case-review-real-overview', 'case-review-real-example', 'real-report-overview', 'real-report-violation', 'real-report-verified', 'real-report-deferred', 'real-report-blurred-preview'];
test('README shows current redacted screenshots from a real test run rather than simulated report diagrams', async () => {
  for (const file of ['README.md', 'README.en.md']) {
    const page = await fs.readFile(path.join(SOURCE_ROOT, file), 'utf8');
    assert.doesNotMatch(page, /!\[[^\]]*\]\(docs\/images\/result-specimen/);
    assert.match(page, /0\.2\.5/);
    assert.match(page, /16.*23/);
    assert.match(page, /未重新执行测试|tests were not rerun/);
    assert.match(page, /不能用它复核原始证据完整性|original evidence completeness can be reverified/);
    assert.match(page, /强模糊占位|heavily blurred, privacy-processed placeholders/);
    assert.match(page, /不表示像素级保真|do not imply pixel-level fidelity/);
    assert.match(page, /不代表该目标已执行或验证|does not mean the goal was executed or verified/);
    assert.doesNotMatch(page, /netlify\.app/);
    for (const name of realExamples) {
      const target = `docs/images/real-example/${name}.jpg`;
      assert.ok(page.includes(target), `${file}: missing real excerpt ${name}`);
      const bytes = await fs.readFile(path.join(SOURCE_ROOT, target));
      assert.equal(bytes.subarray(0, 3).toString('hex'), 'ffd8ff');
      assert.equal(bytes.subarray(-2).toString('hex'), 'ffd9');
    }
  }
  const files = await fs.readdir(path.join(SOURCE_ROOT, 'docs/images/real-example'));
  assert.deepEqual(files.sort(), realExamples.map(name => `${name}.jpg`).sort());
});


test('knowledge maintenance is separate from direct Ego reading in bilingual guides and diagrams', async () => {
  for (const [file, suffix] of [['README.md', '.zh-CN'], ['README.en.md', '']] as const) {
    const page = await fs.readFile(path.join(SOURCE_ROOT, file), 'utf8');
    assert.match(page, /https:\/\/github.com\/99Like-wjj\/project-knowledge-maintainer/);
    assert.match(page, /私有|private/);
    assert.match(page, /knowledge inspect\/query\/read/);
    assert.ok(page.indexOf('https://github.com/99Like-wjj/project-knowledge-maintainer') < page.indexOf('## 当前版本') || file === 'README.en.md' && page.indexOf('https://github.com/99Like-wjj/project-knowledge-maintainer') < page.indexOf('## Current version'));
    assert.ok(page.indexOf('https://github.com/99Like-wjj/project-knowledge-maintainer') < page.indexOf(suffix ? '## 设计理念' : '## Design philosophy'));
    assert.doesNotMatch(page, /以下为上一正式版|Retained capabilities and sources from the previous stable/);
    for (const name of ['design-philosophy', 'architecture', 'workflow']) {
      const svg = await fs.readFile(path.join(SOURCE_ROOT, `docs/images/${name}${suffix}.svg`), 'utf8');
      assert.match(svg, /project-knowledge-maintainer|项目知识库维护 Skill/);
      assert.match(svg, /Independent project knowledge|独立项目知识库/);
      assert.match(svg, /Ego reads directly|Ego 直接按需读取/);
      assert.match(svg, /No maintenance query proxy|不经维护端代理查询/);
      assert.doesNotMatch(svg, /knowledge v3|知识 v3|知识格式\s*v3/i);
      if (suffix) { assert.doesNotMatch(svg, /project-knowledge-maintainer|knowledge inspect/); assert.match(svg, /检查 · 查询 · 读取/); }
      if (name === 'design-philosophy') assert.match(svg, /data-diagram-role="knowledge-input-to-ai"/);
      if (name === 'workflow') assert.ok(svg.indexOf('knowledge-before-testing') < svg.indexOf('translate(0 250)'));
    }
  }
});


test('promotional diagrams avoid coupling labels to the knowledge schema version', async () => {
  const images = path.join(SOURCE_ROOT, 'docs/images');
  for (const name of (await fs.readdir(images)).filter(name => name.endsWith('.svg'))) {
    const svg = await fs.readFile(path.join(images, name), 'utf8');
    assert.doesNotMatch(svg, /knowledge(?: format)?\s*v3|知识(?:格式)?\s*v3/i, name);
  }
});


test('stable release READMEs use the renamed repository and Skill entrypoints', async () => {
  const pkg = JSON.parse(await fs.readFile(path.join(SOURCE_ROOT, 'package.json'), 'utf8')) as { version: string };
  for (const file of ['README.md', 'README.en.md']) {
    const page = await fs.readFile(path.join(SOURCE_ROOT, file), 'utf8');
    assert.ok(page.includes(`https://github.com/99Like-wjj/ai-testing-ego-lite/releases/tag/v${pkg.version}`));
    assert.ok(page.includes('$ai-testing-ego-lite'));
    assert.ok(page.includes('/ai-testing-ego-lite'));
    assert.doesNotMatch(page, /ai-autonomous-testing-ego-lite|0\.2\.1-rc\.1/);
    assert.ok(page.includes('deliveryVersion 2'));
  }
});


test('Chinese README uses the reviewed title and AI Testing Skill description without renaming the Skill', async () => {
  const readme = await fs.readFile(path.join(SOURCE_ROOT, 'README.md'), 'utf8');
  assert.ok(readme.includes('<h1 align="center">AI 自动化测试 · Ego Lite</h1>'));
  assert.ok(readme.includes('**面向 Web 应用的 AI Testing Skill。**'));
  assert.ok(readme.includes('AI 自主分析需求、设计用例、通过 Ego Lite 执行并依据真实证据判断结果'));
  const pkg = JSON.parse(await fs.readFile(path.join(SOURCE_ROOT, 'package.json'), 'utf8')) as { name: string };
  assert.equal(pkg.name, 'ai-testing-ego-lite');
});
