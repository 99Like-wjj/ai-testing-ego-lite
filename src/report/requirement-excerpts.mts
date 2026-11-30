import type { Goal, Report, SourceRef, VerbatimLocation } from '../contracts/model.mjs';
import { formatUi, uiHtml, uiText as u } from './ui-text.mjs';

interface RequirementExcerpt {
  locator: string;
  verbatim: VerbatimLocation;
  excerpt: string;
}

export function caseRequirementExcerpts(goal: Goal, sources: readonly SourceRef[]): RequirementExcerpt[] {
  return sources.flatMap(({ id, locator, verbatim, excerpt }) =>
    verbatim && goal.basis.sourceRefIds.includes(id) ? [{ locator, verbatim, excerpt }] : []);
}

export function reportRequirementExcerpts(report: Report, caseId: string, goal: Goal): RequirementExcerpt[] {
  const frozen = caseRequirementExcerpts(goal, report.requirementSources ?? []);
  const supplied = (report.context?.requirementExcerpts ?? []).flatMap(entry =>
    entry.caseId === caseId && entry.goalId === goal.id
      ? [{ locator: entry.sourceLabel + ' · ' + entry.locator, verbatim: entry.verbatim, excerpt: entry.excerpt }]
      : []);
  return [...frozen, ...supplied];
}

const escapeHtml = (text: string) => text.replace(/[&<>"'\r]/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '\r': '&#13;',
})[char]!);

function caption(excerpt: RequirementExcerpt): string {
  return excerpt.locator + ' · ' + formatUi('第 {line} 行', { line: excerpt.verbatim.line });
}

function requirementExcerptsHtml(excerpts: readonly RequirementExcerpt[]): string {
  if (!excerpts.length) return '';
  const passages = excerpts.map(entry => `<figure><blockquote>${escapeHtml(entry.excerpt)}</blockquote><figcaption>${escapeHtml(caption(entry))}</figcaption></figure>`).join('');
  return uiHtml`<section class="requirement-excerpts" aria-label="需求原文"><h3>需求原文</h3><div class="requirement-excerpt-body">${passages}</div></section>`;
}

export function goalExpectationHtml(expected: string, excerpts: readonly RequirementExcerpt[], renderExpected = escapeHtml): string {
  return uiHtml`<div class="goal-expected"><strong>预期结果</strong><p class="text">${renderExpected(expected)}</p></div>${requirementExcerptsHtml(excerpts)}`;
}

export function requirementExcerptsMarkdown(excerpts: readonly RequirementExcerpt[], escapeCaption: (text: string) => string): string[] {
  if (!excerpts.length) return [];
  const lines = [u('#### 需求原文'), ''];
  for (const entry of excerpts) {
    const fence = '`'.repeat((entry.excerpt.match(/`+/g) ?? []).reduce((length, run) => Math.max(length, run.length + 1), 3));
    lines.push(escapeCaption(caption(entry)), '', fence + 'text', entry.excerpt, fence, '');
  }
  return lines;
}

export const goalExpectationCss = `
.goal-expected,.requirement-excerpts{display:grid;grid-template-columns:68px minmax(0,1fr);gap:12px;border-top:1px solid var(--line);padding-top:10px;margin-top:10px;font-size:12px;line-height:1.55}
.goal-expected{margin-top:12px}
.goal-expected>strong,.requirement-excerpts>h3{margin:0;font-size:11px;line-height:inherit;font-weight:680;color:var(--accent)}
.goal-expected>p,.requirement-excerpts blockquote{margin:0;padding:0;white-space:pre-wrap;overflow-wrap:anywhere}
.requirement-excerpts figure{margin:0}
.requirement-excerpts figure+figure{margin-top:7px}
.requirement-excerpts figcaption{font-size:10px;line-height:1.45;margin-top:2px;color:var(--muted);overflow-wrap:anywhere}
@media(max-width:1150px){.goal-expected,.requirement-excerpts{grid-template-columns:60px minmax(0,1fr);gap:8px}}
@media(max-width:700px){.goal-expected,.requirement-excerpts{grid-template-columns:minmax(0,1fr);gap:5px}}
`;
