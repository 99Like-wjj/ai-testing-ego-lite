import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture, addEvidence, observed, record } from './goals-fixture.mjs';
import { check } from '../src/core/records.mjs';
import { parseAssessment } from '../src/core/validation.mjs';
import { readCurrentContext } from '../src/core/result-views.mjs';
import { blockageIndex, sharesWholePlan } from '../src/contracts/coverage.mjs';
import { goalRequiredRefs } from '../src/contracts/targets.mjs';
import { report as deliver } from '../src/report/delivery.mjs';
import { openReader } from './review-reader-fixture.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Assessment } from '../src/contracts/model.mjs';

const blocked: Assessment = { goalId:'capacity', status:'blocked', rationale:'Handover cannot start without this approval.', observationIds:[], gaps:[],
  blockage:{requiredDependency:'The same application must finish approval.',unreachableAction:'Handle its generated handover.',recoveryCondition:'Approval creates its handover.',
    sources:[{caseId:'one',operationId:'upstream',kind:'violation',id:'saved'}]} };

test('an evidenced prerequisite can block a different case and stays traceable after later results',async t=>{
  const f=await fixture(t),ev=await addEvidence(f);
  await record(f,observed(ev.evidenceId,'violation'),{operationId:'upstream'});
  const write=(a:Assessment)=>record(f,{observations:[],assessments:[a]},{caseId:'two',expectedRevision:1,operationId:'downstream'});
  const invalid=structuredClone(blocked);invalid.blockage!.sources[0]!.id='capacity';
  await assert.rejects(write(invalid),/prerequisite violation/);
  await write(blocked);
  const checked=await check(f.runDir),link=[...blockageIndex(checked.cases).values()][0]!;
  assert.equal(checked.closureReview.accountedCount,2);assert.equal(checked.closureReview.pending.length,2);
  assert.equal(checked.counts.blocked,1);assert.equal(checked.counts.violation,1);assert.deepEqual(link.evidenceIds,[ev.evidenceId]);
  assert.equal(link.affected[0]!.caseId,'two');
  const remaining=await readCurrentContext(f.runDir,{view:'remaining',caseId:'two'}) as {items:{status:string|null;remaining:{blockage?:unknown}}[]};
  assert.equal(remaining.items.length,2);assert.ok(remaining.items.find(a=>a.status==='blocked')?.remaining.blockage);
  const out=path.join(f.root,'coverage-report');await fs.mkdir(out);
  const delivery=await deliver(f.runDir,{outputDir:out});
  const doc=await openReader(t,delivery.reportHtml,'#case=two&goal=capacity');
  assert.match(doc.querySelector('.goal-workbench')!.textContent,/Handle its generated handover/);
  assert.ok(doc.querySelector('[data-related-case="one"][data-related-goal="saved"]'));
  await record(f,{observations:[],assessments:[{goalId:'capacity',status:'not_tested',observationIds:[],gaps:['Retest deferred'],rationale:'User deferred a new attempt.'}]},{caseId:'two',expectedRevision:2,operationId:'after'});
  assert.equal((await check(f.runDir)).counts.blocked,0);
  assert.equal((await check(f.runDir)).cases[1]!.entries[0]!.record.assessments[0]!.status,'blocked');
});

test('resource gaps cannot use the blocked shape, and self or unsupported defect references fail',async t=>{
  assert.throws(()=>parseAssessment({...blocked,blockage:undefined}),/requires/);
  assert.throws(()=>parseAssessment({...blocked,status:'not_tested'}),/blocked/);
  const f=await fixture(t),ev=await addEvidence(f);
  await record(f,observed(ev.evidenceId,'violation'),{operationId:'upstream'});
  const attempt=structuredClone(blocked);attempt.goalId='saved';
  await assert.rejects(record(f,{observations:[],assessments:[attempt]},{expectedRevision:1,operationId:'self'}),/own prerequisite/);
  const upstream={...observed(ev.evidenceId,'violation'),findings:[{id:'gate',title:'Approval cannot finish',goalIds:[],observationIds:['readback'],evidenceIds:[ev.evidenceId],relationReason:'Separate prerequisite defect',reviewState:'reviewed' as const,scope:'additional' as const}]};
  await record(f,upstream,{operationId:'finding-source',expectedRevision:1});
  const other=structuredClone(blocked);other.blockage!.sources=[{caseId:'one',kind:'finding',operationId:'finding-source',id:'gate'}];
  await record(f,{observations:[],assessments:[other]},{operationId:'linked',expectedRevision:2,caseId:'two'});
  assert.equal([...blockageIndex((await check(f.runDir)).cases).values()][0]!.source.kind,'finding');
});

test('a shared plan hint reflects effective dependencies without changing authored references',async t=>{
  const f=await fixture(t),c=(await check(f.runDir)).cases[0]!;
  assert.equal(sharesWholePlan(c),false);
  const first=c.steps[0]!,last=c.steps[c.steps.length-1]!;
  last.dependsOn=[first.id];
  for(const g of c.goals)g.requiredRefs=[...c.criticalConditions.map(v=>'condition:'+v.id),'step:'+last.id];
  assert.equal(sharesWholePlan(c),true);
  assert.ok(goalRequiredRefs(c,c.goals[0]!).includes('step:'+first.id));
  assert.ok(!c.goals[0]!.requiredRefs.includes('step:'+first.id));
});
