import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fixture, caseOf, addEvidence, observed, record, untested } from './goals-fixture.mjs';
import { check } from '../src/core/records.mjs';
import { report, verifyReport } from '../src/report/delivery.mjs';
import { readSourceRun, sourceContext } from '../src/regression/sources.mjs';
import { closureReview } from '../src/contracts/coverage.mjs';

test('ordinary delivery and verification identify unanswered selected goals without assigning a sixth result',async t=>{
  const definition=caseOf();
  definition.goals[1]!.planState='unprepared';
  definition.goals[1]!.preparationGaps=['Missing external prerequisite'];
  definition.goals[1]!.requiredRefs=[];
  const f=await fixture(t,[definition]),initial=await check(f.runDir);
  const [saved,deferred]=initial.cases[0]!.goals;
  const listed=(g:NonNullable<typeof saved>)=>({pointId:g.pointId,caseId:'one',goalId:g.id,title:g.title});
  assert.deepEqual(initial.counts,{verified:0,violation:0,blocked:0,inconclusive:0,not_tested:0});
  assert.deepEqual(initial.closureReview,{selectedCount:2,assessedCount:0,deferredCount:1,accountedCount:1,
    pending:[listed(saved!)],deferred:[{...listed(deferred!),reason:'Synthetic case definition is not prepared.'}]});
  const log=await addEvidence(f), partial=observed(log.evidenceId,'inconclusive');
  partial.assessments[0]!.gaps=['The independent readback is unavailable.'];
  await record(f,partial,{mode:'attempt',operationId:'probe'});
  const original=await fs.readFile(path.join(f.runDir,'results.json'));
  const first=await report(f.runDir),verified=await verifyReport(f.runDir);
  assert.deepEqual(first.closureReview,initial.closureReview);assert.deepEqual(verified.closureReview,first.closureReview);
  assert.match(first.closureReminder!,/无法判断/);assert.equal(verified.closureReminder,first.closureReminder);
  assert.deepEqual(await fs.readFile(path.join(f.runDir,'results.json')),original);
  // The unresolved readback can be recorded as inconclusive. The other selected point already has an explicit reason.
  await record(f,partial,{operationId:'readback-final',expectedRevision:1});
  const explained=await check(f.runDir);
  assert.equal(explained.assessmentComplete,false);
  assert.equal(explained.counts.not_tested,0);
  assert.deepEqual([explained.closureReview.assessedCount,explained.closureReview.deferredCount,explained.closureReview.pending.length],[1,1,0]);
  const resolvedDir=path.join(f.root,'explained-report');await fs.mkdir(resolvedDir);
  assert.equal((await report(f.runDir,{outputDir:resolvedDir})).closureReminder,undefined);
  // A real final assessment takes precedence over its earlier deferral without counting the goal twice.
  await record(f,untested('capacity'),{operationId:'deferred-final',expectedRevision:2});
  const final=await check(f.runDir);
  assert.deepEqual(final.counts,{verified:0,violation:0,blocked:0,inconclusive:1,not_tested:1});
  assert.deepEqual(final.closureReview,{selectedCount:2,assessedCount:2,deferredCount:0,accountedCount:2,pending:[],deferred:[]});
  const out=path.join(f.root,'final-report');await fs.mkdir(out);
  assert.equal((await report(f.runDir,{outputDir:out})).closureReminder,undefined);
  assert.equal((await verifyReport(f.runDir,out)).closureReminder,undefined);
  const prefix=await readSourceRun(f.runDir,{resultsRevision:1});
  assert.deepEqual(prefix.checked.closureReview,initial.closureReview);
  assert.deepEqual(sourceContext(prefix).closureReview,initial.closureReview);
});

test('the frozen selection is exact; a general condition or an empty reason never accounts for a goal',async t=>{
  const f=await fixture(t), checked=await check(f.runDir),c=checked.cases[1]!,g=c.goals[1]!;
  const scoped=closureReview({cases:checked.cases,regressionBinding:{selection:{selectedPointIds:[g.pointId]},deferred:[{pointId:g.pointId,reason:' '}],
    currentConditions:{items:[{caseIds:[c.id],aspect:'data',state:'deferred',statement:'General environment delay'}]}}});
  assert.equal(scoped.selectedCount,1);assert.equal(scoped.accountedCount,0);
  assert.deepEqual(scoped.pending,[{pointId:g.pointId,caseId:c.id,goalId:g.id,title:g.title}]);
});
