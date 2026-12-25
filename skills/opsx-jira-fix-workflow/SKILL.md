---
name: opsx-jira-fix-workflow
version: "1.32.0"
user-invocable: true
disable-model-invocation: true
description: "OpenSpec-flavored end-to-end Jira bug-fix workflow persisting Jira context, root cause, delta specs, design, tasks, verification, and archive into openspec/changes/<name>/ (archived into openspec/specs/). Use when a Jira fix needs behavioral-contract traceability or auditability. Triggers — 「opsx-jira-fix」「OpenSpec Jira 修复」「opsx修复Jira」「opsx自动修复Jira」「ai-proxy 模式」 / opsx jira fix, OpenSpec Jira fix workflow. Do NOT use for quick fixes needing no traceability (use jira-fix-workflow)."
dependencies:
  - solution-review
  - code-design-review
  - hybrid-debug
  - runtime-evidence-debug
  - browser-debug-toolkit
  - node-version-discipline
  - workflow-mode-lifecycle
  - clarifying-question-discipline
  - known-issue-research
  - competitive-research
  - analysis-core
  - test-suite-ensure
  - merge-discipline
  - staged-review-flow
  - opsx-workspace-gate
  - jira-status-lifecycle
  - jira-status-writeback
  - jira-wiki-markup
  - ai-proxy-discipline
  - completion-evidence-discipline
  - domain-language-discipline
  - test-first-discipline
  - design-approval-gate
  - delivery-discipline
  - feature-branch-closeout
  - decision-fog-discipline
  - git-worktree-discipline
  - learn-and-improve
  - figma-pixel-implement
  - figma-pixel-verify
  - runtime-verification-discipline
  - context-budget-discipline
  - observability-advisory-discipline
---

# OPSX Jira Bug-Fix Workflow

End-to-end Jira bug-fix workflow with OpenSpec (`openspec/changes/<name>/` → `openspec/specs/`) as the behavioral source of truth. Never create extra local runtime directories. For quick fixes needing no traceability, use `jira-fix-workflow`.

**Disclosed references** (load only when hit):
- Stage output templates & Stage 3 artifact checklist: [`reference.md`](reference.md)
- Conditional branches (tool/mode/grading tables, `ai-proxy` exits, `queue-child` mode, Figma branch, `leader` dispatch, Jira writeback field map, batch queue): [`BRANCHES.md`](BRANCHES.md)

## Modes & Lifecycle

Follow `workflow-mode-lifecycle` (auto-reverts to Manual on Stage 8 archive completion, `--retry`, failure, review-cap pause, or archive failure; `--resume` keeps checkpoint mode):
- **Manual** (default) / **Auto** (`自动` / `--auto`) / **Force** (`强制` / `--force`, skips difficulty stop only, never verification or archive) / **Retry** (`继续修复` / `--retry`).
- **overlay** (「ai-proxy 模式」「AI 代理模式」「切换 ai-proxy」; wins over naked Auto): bounded proxy checkpoints per [`BRANCHES.md`](BRANCHES.md) §2 and `ai-proxy-discipline` (developer-owned `jira-status-lifecycle` transitions still run).
- **Queue-child** (explicit `queue-child` flag from `goal-driven-queue`): terminal is archive + PR-open per [`BRANCHES.md`](BRANCHES.md) §3.

## Stage 0: Prerequisite Check

Abort/pause on any failure: (1) parse Jira URL/ID & mode, (2) verify Jira readable (`jira-read {JIRA-ID} --live` or MCP, fallback local cache), (3) check Git status (Manual prompts, Auto stashes), (4) load `opsx-workspace-gate` (mandatory, no degraded path), (5) check OpenSpec CLI from project root, (6) on retry, locate existing OpenSpec change from branch name → `openspec/changes/*` Jira ID → PR description (ask 1 disambiguation question only if still ambiguous) and recover progress.

## Stage 1: Read Jira & Claim Lifecycle

- Before first artifact write (`design.md` Jira context), load `git-worktree-discipline`.
- Read latest Jira data (Jira ID, title, priority, status, assignee; description, repro/expected/actual, attachments, comments, data source). Follow `clarifying-question-discipline` (one question per turn) and `domain-language-discipline`; break down multi-subsystem scope into `design.md` if 2+ subsystems are involved.
- **Settle change name** (not a pause gate): user-supplied name or `fix-<jira-id-lower>-<short-topic>`; announce once, create draft via `openspec-new-change` (or reuse Stage 0 change on retry), and write Jira context into `design.md`.
- Load `jira-status-lifecycle` and run its before-analysis decision once assignee and status are known (`stop-identity-unresolved` / `stop-transition-failed` stop immediately; `continue-not-assignee` prints operator notice; all `continue-*` auto-advance to Stage 2).

## Stage 2: Analyze the Problem

Load `analysis-core` and execute §§1–3 (mapping: `{next-stage}` = Stage 3 "Create the OpenSpec change"; `{root-cause step}` = step 5; `{impact-assessment step}` = step 7; `{upstream-eval step}` = step 6). For user-visible/operable outcomes, that load runs `competitive-research` per `analysis-core`. Close with the `analysis-core` §5 gate output block (missing block blocks Stage 3).
- Grade difficulty (`Easy` / `Medium` / `Hard` / `Very hard`) and select path (`Lean` / `Incremental` / `Full`, [`BRANCHES.md`](BRANCHES.md) §1). Write Problem Analysis / Root Cause / Impact into `design.md`. On existence ❌ or description mismatch, pause before writing a Jira comment (`jira-wiki-markup`).

## Stage 3: Create / Validate OpenSpec Change

Read each native OPSX skill's `SKILL.md` before calling. If Stage 1 already created/reused the change, only validate and complete artifacts (do not re-confirm the change name). Ensure `design.md` has Jira Context / Root Cause / Options / Risk / Verification Notes (proposal/delta-spec checklist in [`reference.md`](reference.md)).

## Stage 4: Explore & Review Solutions

- If foggy, run `decision-fog-discipline` first. Present 2–3 YAGNI solutions (core idea, files/modules, OpenSpec coverage, pros/cons/complexity/risk, recommendation).
- **Architecture-boundary precheck** (cross-process/cross-layer candidates only): verify (1) runtime initialization location, (2) boundary legality (bundler static pre-scan defeats dynamic `require`/`import`), (3) ownership classification before short-term cost (`code-design-review` Layer A).
- **[Manual] [Stop]** Wait for user pick (Auto picks best). Dispatch `leader` (`Phase: design`) if role contract exists ([`BRANCHES.md`](BRANCHES.md) §5).
- Load `staged-review-flow` (`{next-stage}` = Stage 5 "Make the plan"; `{artifact-sink}` = `openspec/changes/<change-name>/design.md`; `{extra-dimensions}` = spec coverage + `jira-status-lifecycle` boundary; `{batch-overcap-behavior}` = `N/A`).

## Stage 5: Make the Plan

Use `openspec/changes/<change-name>/tasks.md` as the single checkbox list (small verifiable items covering every delta-spec requirement/scenario, tests, verification, rollback, archive, and post-merge Jira writeback; zero `TBD`/`TODO`). Run `observability-advisory-discipline` (`stage=plan`; produce post-release verification checklist for repair scenarios; runtime write exempt). **[Manual] [Stop]** Wait for confirmation (Auto pauses on Hard/Very hard).

## Stage 6: Execute Fix & Test-Suite Ensure

1. **Pre-write gates**: satisfy `design-approval-gate` and evaluate `context-budget-discipline` (ledger before any reset).
2. **Branch**: create `fix/jira-fix-<JIRA-ID>` (per repo if multi-repo).
3. **Figma branch**: if triggered (`figma.com` / `node-id=` / 像素级还原), follow [`BRANCHES.md`](BRANCHES.md) §4.
4. **Implement**: work `tasks.md` one item at a time, flipping `[ ]` → `[x]` immediately per task; update inaccurate spec/design first. Optional `// fix <JIRA-ID>` comment per repo convention.
5. **Tests (mandatory before Stage 7)**: follow `test-first-discipline` for behavior changes; once all checkboxes are `[x]`, call `test-suite-ensure` (`mode=mandatory`, scoped to changed logic files — failure or declined scaffolding blocks Stage 7).

## Stage 7: Check Verification (Read-Only)

Verify against ledger + artifacts if reset occurred. Cover: (1) OpenSpec validation (`openspec-verify-change`, or `openspec validate <name>`), (2) align Node via `node-version-discipline` then run tests/lint/typecheck/build via `runtime-verification-discipline`, (3) delta-spec cross-check, (4) Jira repro/expected/actual closeout, (5) side-effect check (disclose `Node (declared vX) ✅/⚠️ not aligned`), (6) `analysis-core` §4 debug-verify loop if Stage 2 used a debug skill, (7) Figma pixel verify ([`BRANCHES.md`](BRANCHES.md) §4) if applicable.
- Label results honestly per `staged-review-flow` and `completion-evidence-discipline`. Before an opened-UI image supports the check, inspect it per `completion-evidence-discipline`. Format: [`reference.md`](reference.md). Never submit PR on failed verification.

## Stage 8: Archive, Deliver, Merge & Jira Writeback

Strict order: **8.1 Archive → Pre-delivery advisory → 8.2 Delivery → 8.3 Closeout (+ 8.3.1 Merge discipline) → 8.4 Jira writeback → 8.5 Retrospective**.
1. **8.1 OpenSpec archive**: sync delta specs (`openspec-sync-specs` or via archive) and run `openspec-archive-change` (on failure, never manually edit `openspec/`); confirm main-specs + archive move in git diff. Run `observability-advisory-discipline` (`stage=pre-delivery`; write verification checklist back to Jira before delivery if present; runtime write exempt).
2. **8.2 Delivery**: load `delivery-discipline` (`{commit-context}`: `fix(<scope>): <JIRA-ID> <subject>`; `{pr-body-extra}`: Jira link, root cause, fix approach, OpenSpec path, changed files, verification evidence, risk & rollback).
3. **8.3 Closeout & 8.3.1 Merge discipline**: load `feature-branch-closeout`. On merge (or direct user merge command), load `merge-discipline` and run Part `A→B→R→C→D` (checklist in `merge-discipline/reference.md`; keep/continue skips merge discipline and Jira writeback).
4. **8.4 Jira writeback (post-merge)**: load `jira-status-writeback` (uses `jira-wiki-markup` for Wiki body) with the field map in [`BRANCHES.md`](BRANCHES.md) §6 and `Target branch` from the merged PR/MR base. Close 8.4 with writeback's outcome report.
5. **8.5 Retrospective**: load `learn-and-improve` (archived OpenSpec artifacts bypass sediment-value gate; AI knowledge files require explicit user request).
