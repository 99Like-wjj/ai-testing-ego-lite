# Version history

[简体中文](version-history.md) · [Local acceptance steps (Chinese)](v0.1.5-local-acceptance.md)

The AI interprets goals and judges business outcomes, Ego operates the browser, and local tools retain evidence and deliver reports.

![Newest first: stable 0.2.5, followed by 0.2.4, 0.2.3 and 0.2.2; capability illustration only.](images/version-history.png)

## v0.2.5 · Design experience and general-rule candidates (Stable release)

`0.2.5 / design-capture-1` adds post-generation general-rule candidates and handoff, a cross-cutting invariants-and-concurrency lens in the design guidance, and frozen plan step counts when the report workbench has no recorded action steps. Storage stays v9, knowledge v3, regression v2 and deliveryVersion 2; Ego does not write knowledge, and candidates do not enter cases, reports or history. See the [design note](v0.2.5-design-experience-and-capture.md), [general-rule candidate capture and handoff](../skills/ai-testing-ego-lite/references/general-rule-capture.md) and [release validation](v0.2.5-release-validation.md).

## v0.2.4 · Coverage and prerequisite defects (Stable release)

`0.2.4 / coverage-6` adds blocked assessments, evidence links, outstanding goals and dependency review.

The AI can select goals based on business dependencies and available resources.

At report time the tool lists any selected goals that still need a conclusion, with their IDs and titles. An explicit inconclusive assessment counts as addressed. An interim report shows outstanding work separately from its outcome filters and statistics.

- A muted purple marks blocked goals in the status filters and scene totals. Inconclusive goals retain their amber color. If an executed step lacks a screenshot, `record` identifies the observation and action. The AI can capture the current screen or explain the gap and continue with ordinary report export.
- Blocked goals link an unreachable action and its required dependency to an evidenced prerequisite violation or reviewed finding in the same run. Reports identify affected goals and retest conditions.
- Case review exposes source coverage and direct and transitive prerequisites. Shared whole plans prompt a review without prescribing a business route.
- Use `progress --view remaining` for deferred and unresolved goals. Steps retain linked screenshots, network observations, dialogue and original files. Reports retain the user's language and [model and reasoning effort provenance](../skills/ai-testing-ego-lite/references/report-language-model.md).

Storage v9, knowledge v3, regression v2 and deliveryVersion 2 remain in use. New assessment fields require the updated reader and writer. The [changelog](../CHANGELOG.md), [reader illustration](images/result-specimen.png), [design](v0.2.3-report-reading-design.md) and [validation scope](testing.en.md) remain available.

## v0.2.3 · Case and report reading (Stable release)

Release identity: `0.2.3 / test-writing-4`. Adds scene/optional-module grouping, sourced requirement excerpts, side-by-side steps and evidence, conversation links by task, and issue-ownership filtering. Storage stays v9 and old HTML is not rewritten. See the [design](v0.2.3-report-reading-design.md) and [release validation](v0.2.3-release-validation.md).

## v0.2.2 · HTML report performance (Stable release)

Read document data once, render complete records on demand, update steps locally and load bundle images from original attachments. Storage stays v9; existing reports are not rewritten. See the complete [v0.2.2 release](https://github.com/99Like-wjj/ai-testing-ego-lite/releases/tag/v0.2.2) and [release validation](v0.2.2-release-validation.md). See the [0.2.2 plan and validation](v0.2.2-report-performance.md).

## v0.2.1 · Efficiency, test attachments, review navigation and rename (Stable release)

0.2.1 adds scoped reads, commit feedback, explicit usage summaries, test attachment downloads and review-navigation fixes. Repository, package and Skill use ai-testing-ego-lite. Stored contracts remain v9; deliveryVersion is 2. Get the full renamed package from [v0.2.1 Release](https://github.com/99Like-wjj/ai-testing-ego-lite/releases/tag/v0.2.1) and see [release validation](v0.2.1-release-validation.md). Publication does not update user installations or rewrite historical assets.

### v0.2.1 capabilities and validation context (retained)


- Combine already-determined local preparation and execution in one host invocation while preserving decisions that need new observations.
- Read bounded summaries, goal indices and one point's complete required semantics; export long originals explicitly.
- Separate CLI record receipts from revision-pinned structural feedback. Missing feedback does not reverse a successful commit.
- Summarize explicit usage exports, deduplicate requests, retain unknown metrics and avoid counting cache/reasoning twice.
- Preserve registered test-file originals, purposes and associations, with individual downloads and a static ZIP collection. Safe previews do not execute active content; missing and excluded files remain explicit.
- Review navigation follows filters and restores reading positions on history navigation, with approved/continue-review states and feedback export. UI marks do not replace formal confirmation or execution authorization.
- Unify the new Skill identity/build paths. Review, knowledge, complete conversations, evidence reports, regression and concurrency boundaries remain available.

Stored contracts remain v9, knowledge v3 and regression v2; delivery manifests advance to deliveryVersion 2. New context/record CLI outputs have independent versions; see [formats](asset-formats.en.md) and [toolbox](../skills/ai-testing-ego-lite/references/local-toolbox.en.md). No automatic replacement of old packages or historical reports.

Reports retain the user language and sourced model/reasoning effort for generation and execution; unknown stays unknown and original evidence stays unchanged.

## v0.1.9 · Project knowledge, testing experience and offline review export (Stable release)

0.1.9 adds optional knowledge v3 lookup across structured rules/maps and lightweight project/account records and task-scoped use; main contracts stay v9. See [development validation](v0.1.9-development-validation.md). The stable package is available from [v0.1.9 Release](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.9); see [release validation](v0.1.9-release-validation.md).

This version also strengthens knowledge-related design/execution guidance and supports offline review HTML/JSON exports. The companion [project-knowledge-maintainer](https://github.com/99Like-wjj/project-knowledge-maintainer) creates and updates knowledge; Ego reads format v3 directly. The maintenance repository is private; this link does not grant access.

## v0.1.8 · Stable release

Current revision report-language-model-1 adds user-language reports, stage-specific model/reasoning provenance, wrapping long IDs and baseline-aware scope labels. Original evidence is not translated, and model metadata does not establish business correctness. See [local validation](v0.1.8-report-language-model-validation.md).

This release adds provider-neutral conversation evidence, step input/reply summaries, the selected drawer/fullscreen reader and four quality layers. See the [conversation design and validation](v0.1.8-conversation-review.md). Earlier candidate validation remains historical; optional v9 fields and conversationVersion 1 do not rewrite existing data.

Implements the approved lean case/review/run design, stable-point scope, download originals/file inspection and historical comparisons. Contracts v9, regressionVersion 2, networkVersion 1. Historical data stays unchanged without automatic migration/fallback. See [development validation](v0.1.8-development-validation.md); see [release validation](v0.1.8-release-validation.md).

## v0.1.7 · Report reading, resource clarification and regression reuse

The `0.1.7 / report-step-evidence-1` release uses schema v8. It integrates whole-scope resource communication, first-run tasks/rules, independent run binding and goal comparisons. The [scheme-B reader](v0.1.7-step-evidence.md) places actual steps beside evidence, retaining all goals, expectations and history without inventing execution or changing outcomes. The [v0.1.7 preview](v0.1.7-preview.md) remains historical; broader quality evaluation is not claimed complete.

Branch verification, documentation/image changes and review gates: [cloud review](v0.1.7-cloud-review.md). 2026-10-31: [release, full package and checksums](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.7). See [release validation](v0.1.7-release-validation.md).

## v0.1.6 · Experience, goal assessment and network observation

2026-10-29: [release and full package](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.6). Separate design/execution experience, unified v5 goal records and reports, scoped native observation and host handoff guidance. Old formats are rejected without conversion; historical files remain unchanged. See [release validation (Chinese)](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/blob/v0.1.6/docs/v0.1.6-release-validation.md).

v0.1.6 also concretized design/execution topics and misjudgment examples, shared observations/assessments across serial and parallel records, retained attempts during incremental goal updates, separated outcomes from causes, handled network content/capacity/stop/handoff and fixed linked CLI startup. Engineering, synthetic and isolated browser checks keep distinct coverage; one owner trial is not general business or host acceptance.

### v0.1.6 detailed capabilities and validation sources

v0.1.6 delivered more than experience documentation: goal assessment, unified serial/parallel records, native network observation and the linked CLI/host handoff fix. The current version continues these capabilities. v0.1.6 used schema v5; the later v0.1.7 v8 contract is not attributed retroactively to that release.

- Stage-specific design and execution experience: concise stable indexes and concrete scenarios for prerequisites, data relationships, boundaries/roles, unknown submissions, drag/download, asynchronous observations and recovery risks. Navigation checks and semantic exercises support human-maintained, read-only guidance; there is no RAG, automatic learning or fixed business route.

- Cases group related workflows; source-backed goals hold independently assessable expectations. Steps, conditions and paths retain necessary semantics without becoming extra business goals.
- Serial record and reviewed worker import write the same observations/assessments/entries. Serial reporting does not require fabricated assignments or packets.
- Four explicit outcomes are verified, violation, inconclusive and not_tested. Missing assessments are visibly separate recording gaps, never defaulted to inconclusive.
- Outcomes and causes are separate. Sufficient evidence of a violation can coexist with an unknown cause; uncertainty about the actual action or result is stated specifically.
- Parent scenarios show goal distributions. final updates submitted goals incrementally; attempt preserves history. Follow-up links do not overwrite original anomalies or old conclusions.
- Scoped native network observation records authorized Fetch/XHR, SSE and WebSocket content in a separate Ego context, with queries, content/capacity handling, stop and handoff. It never replays business requests or treats HTTP success as business acceptance.
- The linked CLI entrypoint executes correctly. Host guidance covers real workers, accessible context, permissions, in-flight handles, total active capacity and run-wide packet identifiers. No fixed host dispatcher or general live-host acceptance is implied.

See the source-backed records for [experience development and expansion](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/blob/v0.1.6/docs/v0.1.6-development-validation.md), [goal assessment](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/blob/v0.1.6/docs/v0.1.6-goal-assessment-validation.md), [network observation](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/blob/v0.1.6/docs/v0.1.6-network-validation.md), [host-fix integration](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/blob/v0.1.6/docs/v0.1.6-cross-host-integration.md) and [release closeout](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/blob/v0.1.6/docs/v0.1.6-release-validation.md). Engineering checks, synthetic exercises, isolated browser observations and the owner's single local trial keep their separate validation limits.

## v0.1.5 · Resource clarification

**Formal version: 2026-10-25.** [Release, package and checksums](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.5). Scoped behavioral acceptance has been completed. The source adds resource-readiness guidance, discoverable from the Skill entrypoint. The AI infers prerequisites from each goal, checks available facts within authorization, asks about material gaps, pauses dependent actions and may continue independent authorized work. Supplied resources require verification before resuming; new dependencies can emerge during execution.

Acceptance ambiguity, resource availability and permission to act remain separate. Existing evidence, result and worker-packet tools are reused; no new resource JSON contract or fixed business workflow is introduced. Cases/results/evidence v3 and manifest/report v4 remain unchanged. This page and bilingual overview images explain the history.

The AI still judges sufficiency, questions and recovery. Auxiliary notes are not automatically covered by report verification. Engineering checks do not prove reliable behavior in real projects. The complete Node.js 22+ package and Codex Skill metadata report 0.1.5 without a dev suffix. Repository/Skill identifiers are ai-autonomous-testing-ego-lite; see the [rename guide](rename-upgrade.md) before an authorized installation migration. Formal release does not imply every scenario is verified.

## Released versions

Earlier release times below are GitHub published_at converted to Asia/Shanghai; use the v0.1.5 Release for its exact publication time. Development dates in the historical changelog retain their original meaning.

### v0.1.4 · Configurable concurrency

**Formal release, 2026-10-24 19:56.** [Release, package and checksums](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.4)

Independent cases may run within explicit user limits; the default is serial. Native workers seal evidence for coordinator review. Execution records track Spaces, deviations, unfinished work and explicit per-goal assessments. Maintained TypeScript is distributed as compiled JavaScript.

New manifests/reports use v4; business records remain v3. Execution/configuration/worker packets use v1 and executionRead uses v2. Existing v3 runs retain their format. A concurrency limit does not guarantee host capacity, and Spaces do not guarantee account or backend isolation. See the Release for validation limits.

### v0.1.3 · Evidence and complete delivery

**Formal release, 2026-10-23 00:05.** [Release, package and checksums](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.3)

Evidence registration, revisioned results, retained attempts, progress and integrity checks make conclusions reviewable. Default delivery includes offline HTML, JSON and Markdown, with real screenshots required for key UI conclusions. Complete packages and report readback address missing-tool and delivery gaps; retrospective assembly preserves original records.

Assets moved to v3. Rebuild v2 cases from original sources into a new run; do not only change version numbers or overwrite history. Hashes prove byte consistency, not authenticity or business correctness. Synthetic checks and local trials do not cover every real scenario.

### v0.1.2 · Business-intent steps

**Experimental prerelease, 2026-10-22 17:11.** [Prerelease, package and checksums](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.2)

Business-intent actions and optional step checkpoints avoid inventing UI details. Overall expectations and sources remain required. Acceptance questions prevent pass/fail until resolved. External and AI-authored cases share the format and can be drafted without execution.

Asset format stayed v2. This version did not include v0.1.3 evidence-rich delivery or v0.1.4 concurrency. Historical synthetic tests were not Windows/Ego business acceptance.

## Earlier development

The changelog records v0.1.0/v0.1.1 development. No corresponding remote Tags/Releases were found during this review, so these are not presented as verified formal releases. Feature attribution follows tagged source, Releases and the changelog; v0.1.5 strengthens resource clarification rather than introducing acceptance questions for the first time. Illustrations are not test screenshots.
