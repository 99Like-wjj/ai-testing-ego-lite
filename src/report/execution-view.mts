import { uiText } from './ui-text.mjs';
/** Views project committed assessments only; execution ledgers never supply business results. */
import type { CheckedCase, Observation, Report, Status } from '../contracts/model.mjs';
export const labels: Record<Status,string> = { verified: '已验证', violation: '发现违反', blocked: '阻塞', inconclusive: '无法判断', not_tested: '未测试' } as const;
export function observationEvidenceIds(item: Observation): string[] {
  return [...new Set([...item.evidenceIds, ...(item.actions ?? []).flatMap(action => action.evidenceIds), ...(item.evidenceLinks ?? []).map(link => link.evidenceId)])];
}
export function caseGoals(_report: Report, c: CheckedCase) {
  return c.goals.map(goal => {
    const assessment = c.assessments.find(item => item.goalId === goal.id);
    const observations = assessment ? c.observations.filter(item => assessment.observationIds.includes(item.id)) : [];
    const events=c.actionEvents.filter(e=>observations.some(o=>o.actionEventIds?.includes(e.id)));
    const contexts = c.contexts.filter(context => observations.some(item => item.contextId === context.id)||events.some(e=>e.contextId===context.id));
    return { goal, assessment, observations, contexts,
      evidenceIds: [...new Set([...events.flatMap(e=>e.evidenceIds),...observations.flatMap(observationEvidenceIds), ...(assessment?.diagnosis?.evidenceIds ?? []),
        ...(assessment?.phenomena ?? []).flatMap(item => item.evidenceIds),
        ...contexts.flatMap(context => [context.environment, context.identity, context.objects, context.initialState, context.authorization].flatMap(fact => fact.sources.flatMap(s=>s.evidenceIds)))])] };
  });
}
export function goalDistribution(c: CheckedCase): string {
  const counts: Record<Status,number> = { verified: 0, violation: 0, blocked: 0, inconclusive: 0, not_tested: 0 };
  for (const assessment of c.assessments) counts[assessment.status]++;
  return Object.entries(counts).filter(([, count]) => count > 0).map(([status, count]) => uiText(labels[status as Status]) + ' ' + count).join('，');
}
