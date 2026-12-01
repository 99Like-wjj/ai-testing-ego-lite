/** Read-only projections shared by the CLI and offline readers. */
import type { Assessment, Case, CheckedCase, EvidenceItem, Observation, Report } from './model.mjs';
import { goalRequiredRefs, requiredRefs } from './targets.mjs';

export function sharesWholePlan(c: Case): boolean {
  const obligations = requiredRefs(c);
  return c.goals.length > 1 && obligations.length > 0
    && c.goals.every(goal => goalRequiredRefs(c, goal).length === obligations.length);
}

type DefectRef = NonNullable<Assessment['blockage']>['sources'][number];
export const defectKey = (ref: DefectRef) => JSON.stringify([ref.caseId, ref.operationId, ref.kind, ref.id]);

export function blockageIndex(cases: readonly CheckedCase[]) {
  const entries = new Map(cases.flatMap(c => c.entries.map(e => [e.operationId, e] as const)));
  const byCase = new Map(cases.map(c => [c.id, c]));
  const links = new Map<string, { source: DefectRef; title: string; evidenceIds: string[]; affected: {caseId:string;goalId:string;pointId:string}[] }>();
  for (const c of cases) for (const assessment of c.assessments) {
    if (!assessment.blockage) continue;
    const goal = c.goals.find(g => g.id === assessment.goalId)!;
    for (const source of assessment.blockage.sources) {
      const key = defectKey(source);
      let link = links.get(key);
      if (!link) {
        const owner = byCase.get(source.caseId);
        const record = entries.get(source.operationId)?.record;
        const finding = source.kind === 'finding' ? record?.findings?.find(f => f.id === source.id) : undefined;
        const violation = source.kind === 'violation' ? record?.assessments.find(a => a.goalId === source.id) : undefined;
        const observations = owner?.observations.filter(o => violation?.observationIds.includes(o.id)) ?? [];
        link = { source, title: finding?.title ?? violation?.display?.title ?? owner?.goals.find(g => g.id === source.id)?.title ?? source.id,
          evidenceIds: finding?.evidenceIds ?? [...new Set(observations.flatMap(o => o.evidenceIds))], affected: [] };
        links.set(key, link);
      }
      link.affected.push({ caseId: c.id, goalId: goal.id, pointId: goal.pointId });
    }
  }
  return links;
}

export function actionCoverage(observations: readonly Observation[], catalog: ReadonlyMap<string, EvidenceItem>) {
  return observations.flatMap(o => (o.actions ?? []).map(a => {
    const evidence = a.evidenceIds.flatMap(id => catalog.has(id) ? [catalog.get(id)!] : []);
    return { observationId: o.id, actionId: a.id, evidenceIds: a.evidenceIds,
      screenshots: evidence.filter(e => e.kind === 'screenshot').map(e => e.id),
      network: evidence.filter(e => e.metadata?.networkCaptureIds?.length || e.source === 'Selected committed local network observations').map(e => ({
        evidenceId: e.id, captureIds: e.metadata?.networkCaptureIds ?? [], limitations: e.metadata?.limitations ?? [],
        contentState: e.metadata?.contentState ?? null
      })), conversations: a.conversations ?? [], files: a.fileUses ?? [] };
  }));
}


export interface ClosurePoint {pointId:string;caseId:string;goalId:string;title:string}
export interface ClosureReview {
  selectedCount:number;assessedCount:number;deferredCount:number;accountedCount:number;
  pending:ClosurePoint[];deferred:(ClosurePoint & {reason:string})[];
}

/** Only this frozen scope, its final assessments and explicit per-point deferrals account for selected work. */
export function closureReview(report:Pick<Report,'cases'|'regressionBinding'>):ClosureReview {
  const binding=report.regressionBinding as {selection?:{selectedPointIds?:string[]};deferred?:{pointId:string;reason:string}[]}|undefined;
  const selected=Array.isArray(binding?.selection?.selectedPointIds)?new Set(binding.selection.selectedPointIds):undefined;
  const reasons=new Map((binding?.deferred??[]).filter(d=>typeof d.reason==='string'&&d.reason.trim()).map(d=>[d.pointId,d.reason]));
  const pending:ClosurePoint[]=[], deferred:ClosureReview['deferred']=[];
  let selectedCount=0,assessedCount=0;
  for (const c of report.cases) {
    const final=new Set(c.assessments.map(a=>a.goalId));
    for(const g of c.goals) {
      if(selected && !selected.has(g.pointId))continue;
      selectedCount++;
      if(final.has(g.id)){assessedCount++;continue;}
      const point={pointId:g.pointId,caseId:c.id,goalId:g.id,title:g.title},reason=reasons.get(g.pointId);
      if(reason)deferred.push({...point,reason});
      else pending.push(point);
    }
  }
  return {selectedCount,assessedCount,deferredCount:deferred.length,accountedCount:assessedCount+deferred.length,pending,deferred};
}

export function closureCounts(review:ClosureReview) {
  const {selectedCount,assessedCount,deferredCount,accountedCount}=review;
  return {selectedCount,assessedCount,deferredCount,accountedCount,pendingCount:review.pending.length};
}
