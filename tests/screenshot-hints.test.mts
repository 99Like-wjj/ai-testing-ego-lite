import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fixture, addEvidence, observed, record, request, writeJSON, type Fixture } from './goals-fixture.mjs';
import { recordWithFeedback } from '../src/core/record-feedback.mjs';
import { check } from '../src/core/records.mjs';
import { reviewPrompts } from '../src/report/reviewability.mjs';
import { report, verifyReport } from '../src/report/delivery.mjs';
import { TOOL_ROOT } from '../src/scripts/toolchain.mjs';
import { conforms, schema } from './schema-support.mjs';

async function checkReceipt(value:unknown){
  const doc=JSON.parse(await fs.readFile(path.join(TOOL_ROOT,'schemas','record-response.schema.json'),'utf8'));
  assert.ok(conforms(value,schema(doc),doc));
}

const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNIAwAAaABn0/grvwAAAABJRU5ErkJggg==','base64');
async function screenshot(f:Fixture,revision:number){
  const file=path.join(f.root,'frame.png');await fs.writeFile(file,png);
  return (await addEvidence(f,{sourceFile:file,kind:'screenshot',expectedRevision:revision,operationId:'frame-'+revision})).evidenceId;
}
const action=(id:string,evidenceIds:string[],plan='create')=>({id,description:'Synthetic '+id,result:'Observed '+id,planRefs:['step:'+plan],evidenceIds});
const exec=promisify(execFile);

test('log-only actual step and violation via real CLI produce localized hints; usual export still succeeds',async t=>{
  const f=await fixture(t), log=await addEvidence(f), payload=observed(log.evidenceId,'violation');
  payload.observations[0]!.actions=[action('read',[log.evidenceId])];
  const input=path.join(f.root,'record.json'); await writeJSON(input,request(payload));
  const receipt=JSON.parse((await exec(process.execPath,[path.join(TOOL_ROOT,'scripts/ego.mjs'),'record','--run-dir',f.runDir,'--request',input])).stdout);
  assert.equal(receipt.committed,true);await checkReceipt(receipt);
  for(const code of ['missing_step_screenshot','missing_result_screenshot']){
    assert.deepEqual(receipt.feedback.hints.find((h:{code:string})=>h.code===code),
      {caseId:'one',goalId:'saved',pointId:(await check(f.runDir)).cases[0]!.goals[0]!.pointId,code,observationId:'readback',actionId:'read'});
  }
  const delivery=await report(f.runDir);assert.equal(delivery.deliveryComplete,true);
  assert.equal((await verifyReport(f.runDir)).filesVerified,true);
  assert.equal((await check(f.runDir)).counts.violation,1);
  assert.ok((await fs.readFile(delivery.reportMarkdown,'utf8')).includes('readback/read'));
});

test('unassigned attempt is actionable without inventing a goal or importing later evidence into replay',async t=>{
  const f=await fixture(t), log=await addEvidence(f), initial=observed(log.evidenceId).observations[0]!;
  initial.actions=[action('press',[log.evidenceId])];
  const attempt=request({observations:[initial],assessments:[]},{mode:'attempt',operationId:'attempt'});
  const first=await recordWithFeedback({runDir:f.runDir,request:attempt});
  await checkReceipt(first);
  assert.deepEqual(first.feedback.affectedPointIds,[]);
  assert.deepEqual(first.feedback.hints,[{caseId:'one',goalId:null,pointId:null,code:'missing_step_screenshot',observationId:'readback',actionId:'press'}]);
  const screen=await screenshot(f,1), final=observed(screen),o=final.observations[0]!;
  o.id='finished';o.actions=[action('read',[screen])];final.assessments[0]!.observationIds=[o.id];
  const newer=await recordWithFeedback({runDir:f.runDir,request:request(final,{expectedRevision:1,operationId:'finished'})});
  assert.ok(!newer.feedback.hints.some(h=>h.code.includes('screenshot')));
  const replay=await recordWithFeedback({runDir:f.runDir,request:attempt});assert.deepEqual(replay.feedback,first.feedback);
});

test('a before-state image or a different goal’s screenshot cannot stand in for a later checked state',async t=>{
  const f=await fixture(t), screen=await screenshot(f,0), log=await addEvidence(f,{expectedRevision:1});
  const payload=observed(screen), o=payload.observations[0]!;
  o.actions=[action('setup',[screen])];o.phase={expected:'after',observed:'before',basis:'Captured before the state transition.'};
  const first=await recordWithFeedback({runDir:f.runDir,request:request(payload)});
  assert.ok(first.feedback.hints.some(h=>h.code==='phase_mismatch'));
  assert.ok(first.feedback.hints.some(h=>h.code==='missing_result_screenshot'));
  assert.ok(!first.feedback.hints.some(h=>h.code==='missing_step_screenshot'));
  const later=observed(log.evidenceId);later.observations[0]!.id='combined';later.assessments[0]!.observationIds=['combined'];
  const combined=later.observations[0]!;combined.evidenceIds.push(screen);combined.coveredRefs.push('step:capacity');
  combined.actions=[action('save',[log.evidenceId]),action('separate-check',[screen],'capacity')];
  const second=await recordWithFeedback({runDir:f.runDir,request:request(later,{expectedRevision:1,operationId:'second'})});
  assert.ok(second.feedback.hints.some(h=>h.code==='missing_result_screenshot' && h.goalId==='saved'));
  assert.ok(second.feedback.hints.some(h=>h.code==='missing_step_screenshot' && h.actionId==='save'));
});

test('ambiguous shared screenshots are review suggestions, not altered business outcomes',async t=>{
  const f=await fixture(t),screen=await screenshot(f,0),sameBytes=await screenshot(f,1);
  const payload=observed(screen,'violation'),o=payload.observations[0]!;
  o.evidenceIds.push(sameBytes);o.actions=[action('first',[screen]),action('again',[sameBytes])];
  await record(f,payload);const data=await check(f.runDir), hints=reviewPrompts(data);
  assert.ok(hints.some(h=>h.code==='check_result_screenshot'));
  assert.equal(hints.filter(h=>h.code==='check_step_screenshot').length,2);
  assert.ok(!hints.some(h=>h.code==='missing_step_screenshot'));
  assert.equal(data.counts.violation,1);
});
