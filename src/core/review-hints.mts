/** Advisory projections of immutable records; they never select an action or change a verdict. */
import type { Assessment, Observation, Report, ResultEntry } from '../contracts/model.mjs';
import { goalRequiredRefs } from '../contracts/targets.mjs';

export type HintCode = 'missing_reading'|'repeated_reading'|'defect_title_repeats_goal'|'phase_mismatch'|'missing_input_summary'|'missing_reply_summary'|'unstructured_gap'|'action_without_evidence'
  |'missing_step_screenshot'|'check_step_screenshot'|'missing_result_screenshot'|'check_result_screenshot';
export interface ReviewHint {
  caseId:string;goalId:string|null;pointId:string|null;code:HintCode;
  observationId:string|null;actionId:string|null;
}
type Location = Pick<ReviewHint,'observationId'|'actionId'>;
type HintReport = Pick<Report,'cases'|'context'> & Partial<Pick<Report,'evidenceCatalog'|'evidenceIntegrity'>>;

function resultScreenshotHint(claims:readonly Assessment[], a:Assessment, observations:Observation[], refs:string[],
  screenshots:ReadonlyMap<string,string>, shared:ReadonlySet<string>): (Location & {code:HintCode}) | undefined {
  const candidates:Location[]=[];
  for (const o of observations) {
    // A screenshot from before a submit/readback is useful context, but cannot establish its later result.
    if (o.phase?.observed==='before' || o.phase && o.phase.expected!=='unknown' && o.phase.observed!=='unknown' && o.phase.expected!==o.phase.observed) continue;
    const targetSteps=refs.filter(r=>r.startsWith('step:'));
    const actions=o.actions??[];
    const linked=new Set(actions.flatMap(action=>action.evidenceIds));
    const shots=[
      ...actions.filter(act=>!act.planRefs.length || !targetSteps.length || act.planRefs.some(ref=>targetSteps.includes(ref)))
        .flatMap(act=>act.evidenceIds.filter(id=>screenshots.has(id)).map(id=>({id,action:act}))),
      ...o.evidenceIds.filter(id=>screenshots.has(id) && !linked.has(id)).map(id=>({id,action:undefined}))
    ];
    const otherGoal=claims.some(other=>other.goalId!==a.goalId && other.observationIds.includes(o.id));
    for (const shot of shots) {
      const directFinding=a.phenomena?.some(p=>p.observationIds.includes(o.id) && p.evidenceIds.includes(shot.id));
      const resultPhase=o.phase?.observed==='after' || o.phase?.observed==='static';
      const singleAction=!o.phase && observations.length===1 && actions.length===1 && Boolean(shot.action?.result);
      if (!shared.has(shot.id) && (directFinding || !otherGoal && (resultPhase && (!actions.length || actions.length===1 && shot.action) || singleAction))) return;
      candidates.push({observationId:o.id,actionId:shot.action?.id??null});
    }
  }
  const only=observations.length===1?observations[0]:undefined;
  const location=candidates.length===1?candidates[0]!:{observationId:only?.id??null, actionId:only?.actions?.length===1?only.actions[0]!.id:null};
  return {...location,code:candidates.length?'check_result_screenshot':'missing_result_screenshot'};
}

export function reviewHints(report:HintReport, submitted?:ResultEntry):ReviewHint[]{
  const hints:ReviewHint[]=[];
  const missing=new Set(report.evidenceIntegrity?.missingScreenshotIds);
  const photosByCase=new Map<string,Map<string,string>>();
  for(const item of report.evidenceCatalog?.items??[]){
    if(item.kind!=='screenshot' || missing.has(item.id) || item.metadata?.testFile || ['excluded','failed'].includes(item.metadata?.contentState??''))continue;
    const photos=photosByCase.get(item.caseId)??new Map<string,string>();
    photos.set(item.id,item.sha256); photosByCase.set(item.caseId,photos);
  }
  for(const c of report.cases){
    if(submitted && c.id!==submitted.caseId) continue;
    // Only locally registered references can satisfy these hints. Report history and retrospective descriptions are not live screenshots.
    const photos=photosByCase.get(c.id)??new Map<string,string>();
    const owners=new Map<string,string>(), sharedBytes=new Set<string>();
    for(const o of c.observations)for(const action of o.actions??[]){
      const owner=JSON.stringify([o.actionEventIds?.length?[...o.actionEventIds].sort():o.id,action.id]);
      for(const id of action.evidenceIds){
        const digest=photos.get(id);if(!digest)continue;
        if(owners.has(digest) && owners.get(digest)!==owner)sharedBytes.add(digest);
        else owners.set(digest,owner);
      }
    }
    const shared=new Set([...photos].filter(([,digest])=>sharedBytes.has(digest)).map(([id])=>id));
    const assessments=submitted?submitted.record.assessments:c.assessments;
    const assigned=new Set<string>();
    const stepHint=(ids:string[]):HintCode|undefined=>{
      const own=ids.filter(id=>photos.has(id));
      if(!own.length)return 'missing_step_screenshot';
      if(own.every(id=>shared.has(id)))return 'check_step_screenshot';
    };
    for(const a of assessments){
      const goal=c.goals.find(g=>g.id===a.goalId)!;
      const push=(code:HintCode,observationId:string|null=null,actionId:string|null=null)=>hints.push({caseId:c.id,goalId:a.goalId,pointId:goal.pointId,code,observationId,actionId});
      const reading=report.context?.readerNotes?.find(n=>n.caseId===c.id&&n.goalId===a.goalId),title=reading?.title??a.display?.title,actual=reading?.description??a.display?.actual;
      if ((a.status === 'not_tested' || a.status === 'inconclusive') && !a.gapDetails?.length) push('unstructured_gap');
      if(a.status!=='not_tested'&&(!title||!actual))push('missing_reading');
      if(title&&actual&&title.trim()===actual.trim())push('repeated_reading');
      if(a.status==='violation'&&title?.trim()===goal.title.trim())push('defect_title_repeats_goal');
      const observed=c.observations.filter(o=>a.observationIds.includes(o.id));
      if(report.evidenceCatalog && (a.status==='verified'||a.status==='violation')){
        const hint=resultScreenshotHint(submitted?[...c.assessments,...assessments]:assessments,a,observed,goalRequiredRefs(c,goal),photos,shared);
        if(hint)push(hint.code,hint.observationId,hint.actionId);
      }
      for(const o of observed){
        assigned.add(o.id);
        if(o.phase&&o.phase.expected!=='unknown'&&o.phase.observed!=='unknown'&&o.phase.expected!==o.phase.observed)push('phase_mismatch',o.id);
        for(const action of o.actions??[]){
          if (!action.evidenceIds.length) push('action_without_evidence', o.id, action.id);
          const hint=report.evidenceCatalog && stepHint(action.evidenceIds);
          if(hint)push(hint,o.id,action.id);
          const contextual=report.context?.conversations?.some(v=>v.caseId===c.id&&v.goalId===a.goalId&&v.actions.some(x=>x.observationId===o.id&&x.actionId===action.id));
          if(!action.conversations?.length&&!contextual)continue;
          const note=reading?.actions.find(x=>x.observationId===o.id&&x.actionId===action.id);
          if(!action.inputSummary&&!note?.inputSummary)push('missing_input_summary',o.id,action.id);
          if(!action.replySummary&&!note?.replySummary)push('missing_reply_summary',o.id,action.id);
        }
      }
    }
    if(report.evidenceCatalog){
      // An attempt may have observations before any goal assessment. Never assign it to a guessed goal.
      if(!submitted)for(const entry of c.entries)for(const a of entry.record.assessments)for(const id of a.observationIds)assigned.add(id);
      const standalone=submitted?submitted.record.observations:c.observations;
      for(const o of standalone.filter(o=>!assigned.has(o.id)))for(const action of o.actions??[]){
        const code=stepHint(action.evidenceIds);
        if(code)hints.push({caseId:c.id,goalId:null,pointId:null,observationId:o.id,actionId:action.id,code});
      }
    }
  }
  return hints;
}
