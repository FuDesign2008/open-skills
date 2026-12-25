---
name: opsx-solve-workflow
version: "1.30.0"
user-invocable: true
disable-model-invocation: true
description: "Eight-stage PDCA workflow persisting analysis, proposal, delta specs, design, tasks, verification, and archive into OpenSpec artifacts (openspec/changes/<name>/ → openspec/specs/). Use for features, refactors, or bugs needing behavioral-contract traceability or auditability. Triggers — 「opsx解决」「OpenSpec解决」「创建opsx变更」「opsx自动解决」「ai-proxy 模式」 / opsx solve, OpenSpec solve workflow, ai-proxy mode. Do NOT use for quick one-off edits (use solve-workflow)."
dependencies:
  - solution-review
  - code-design-review
  - hybrid-debug
  - runtime-evidence-debug
  - browser-debug-toolkit
  - node-version-discipline
  - learn-and-improve
  - workflow-mode-lifecycle
  - clarifying-question-discipline
  - known-issue-research
  - competitive-research
  - analysis-core
  - test-suite-ensure
  - merge-discipline
  - staged-review-flow
  - opsx-workspace-gate
  - completion-evidence-discipline
  - domain-language-discipline
  - test-first-discipline
  - design-approval-gate
  - delivery-discipline
  - feature-branch-closeout
  - decision-fog-discipline
  - git-worktree-discipline
  - figma-pixel-implement
  - figma-pixel-verify
  - runtime-verification-discipline
  - ai-proxy-discipline
  - context-budget-discipline
  - observability-advisory-discipline
---

# OPSX Eight-Stage Problem-Solving Workflow

Combines `solve-workflow`'s eight-stage PDCA gating with OpenSpec artifact persistence (`openspec/changes/<name>/` archived into `openspec/specs/`). For quick edits needing no traceability, use `solve-workflow`.

**Disclosed references** (load only when hit):
- Stage output templates: [`reference.md`](reference.md)
- Conditional branches (Path/artifact map, Stage 1 exceptions/perf routing, `ai-proxy` exits, Figma pixel branch, `leader` dispatch, frozen-card evidence, OpenSpec guardrails): [`BRANCHES.md`](BRANCHES.md)

## Modes & Lifecycle

Follow `workflow-mode-lifecycle` (auto-reverts to Manual on archive completion, new PDCA round, review-cap pause, or archive failure):
- **👤 Manual** (default): pause at exits marked `[Stop]` (Stages 1, 2-mismatch, 3, 4, 5, 7, 8).
- **🤖 Auto** (triggers containing `自动`): auto-advances through verification; Stage 4 review caps at 3 rounds then pauses.
- **overlay** (「ai-proxy 模式」「AI 代理模式」「切换 ai-proxy」; wins over naked Auto): bounded proxy checkpoints per [`BRANCHES.md`](BRANCHES.md) §3 and `ai-proxy-discipline`.

## Stage 0: Workspace Gate & Path Selection

Load `opsx-workspace-gate` (no degraded path). Once it passes:
1. **Settle change name** (not a pause gate): use user-supplied name or generate kebab-case; announce once and continue to Stage 1 without a naming menu. Do not create the directory before Stage 1 confirmation in Manual mode.
2. **Declare Path** (`Full` / `Incremental` / `Lean` per [`BRANCHES.md`](BRANCHES.md) §1).

## Stage 1: Clarify the Problem (Read-Only, No Artifact)

- Follow `clarifying-question-discipline` (one question per turn) and `domain-language-discipline`. Read/Grep forbidden except user-referenced paths/snippets ([`BRANCHES.md`](BRANCHES.md) §2); emit no technical conclusions.
- **[👤 Manual]** Restate problem, extract goal/constraints/background/expected outcome, break down multi-subsystem scope if needed, format per [`reference.md`](reference.md). **[Stop]** Wait for user confirmation.
- **After confirmation** (or immediately in Auto): create the change via `openspec-new-change` (read its `SKILL.md` first) using the settled name, record the chosen path, and enter Stage 2.

## Stage 2: Analyze the Problem (No Artifact)

Load `analysis-core` and execute §§1–3 (mapping: `{next-stage}` = Stage 3 "Explore solutions"; `{root-cause step}` = step 5; `{impact-assessment step}` = step 7; `{upstream-eval step}` = step 6). For user-visible/operable outcomes, that load runs `competitive-research` per `analysis-core`. Close with the `analysis-core` §5 gate output block (missing block blocks Stage 3). On existence failure or code mismatch, **[Stop]** for user confirmation.

## Stage 3: Explore Solutions & Create Proposal/Specs

- If foggy, run `decision-fog-discipline` first.
- **Architecture-boundary precheck** (cross-process/cross-layer candidates only): verify (1) runtime initialization location, (2) boundary legality (bundler static pre-scan defeats dynamic `require`/`import`), (3) ownership classification before weighing short-term cost (`code-design-review` Layer A).
- Present 2–5 YAGNI solutions (core idea, capabilities/behavior changes, OpenSpec capabilities, pros/cons/complexity/risk, recommendation). **[👤 Manual] [Stop]** Wait for user selection.
- Before first artifact write (`proposal.md`), load `git-worktree-discipline`. Then via `openspec-continue-change` (read `SKILL.md` first): (1) create `proposal.md` merging Stage 2 Why/Impact + Stage 3 What/Capabilities; (2) create delta specs `specs/<capability>/spec.md` (`BRANCHES.md` §7).

## Stage 4: Review the Solution & Create Design

- If `.claude/agents/_contract.md` exists, dispatch `leader` (`Phase: design`, `escalated`) per [`BRANCHES.md`](BRANCHES.md) §5 before review.
- Load `staged-review-flow` (`{next-stage}` = Stage 5 "Make the plan"; `{artifact-sink}` = `design.md` via `openspec-continue-change`; `{extra-dimensions}` = spec compliance; `{batch-overcap-behavior}` = `N/A`). **[👤 Manual] [Stop]** Wait for pass verdict, then create `design.md` via `openspec-continue-change`.

## Stage 5: Make the Plan

Generate `tasks.md` via `openspec-continue-change` (never hand-write directly; fine-grained checkboxes, no `TBD`/`TODO`). Run `observability-advisory-discipline` (`stage=plan`; silent if unconfigured; runtime write exempt). **[👤 Manual] [Stop]** Wait for user confirmation before Stage 6.

## Stage 6: Execute the Plan

1. **Pre-write gates**: satisfy `design-approval-gate` and evaluate `context-budget-discipline` (ledger before any reset).
2. **Figma branch**: if triggered (`figma.com` / `node-id=` / 像素级还原), follow [`BRANCHES.md`](BRANCHES.md) §4.
3. **Implement**: call `openspec-apply-change` (read `SKILL.md` first); confirm proposal/specs/design/tasks exist; work one task at a time and flip `[ ]` → `[x]` immediately per task; update artifacts first if spec/design is inaccurate.
4. **Tests (mandatory before Stage 7)**: follow `test-first-discipline` for behavior changes; once all checkboxes are `[x]`, call `test-suite-ensure` (`mode=mandatory`, scoped to changed logic files — failure or declined scaffolding blocks Stage 7).

## Stage 7: Check & Verify (Read-Only)

- Dispatch `leader` (`Phase: verify`) if role contract exists ([`BRANCHES.md`](BRANCHES.md) §5); verify against ledger + artifacts if reset occurred.
- Cover all layers: (1) OpenSpec validation (`openspec-verify-change`, or `openspec validate <name>` if absent), (2) align Node via `node-version-discipline` then run project tests/typecheck/lint/build via `runtime-verification-discipline`, (3) delta-spec requirement/scenario cross-check, (4) `analysis-core` §4 debug-verify loop if Stage 2 used a debug skill, (5) Figma pixel verify ([`BRANCHES.md`](BRANCHES.md) §4) if applicable.
- Label every result honestly per `staged-review-flow` and `completion-evidence-discipline`. Before an opened-UI image supports the check, inspect it per `completion-evidence-discipline`. (Frozen-card evidence: [`BRANCHES.md`](BRANCHES.md) §6; format: [`reference.md`](reference.md).)
- **[👤 Manual] [Stop]** Wait for confirmation before archiving (never archive on failed verification).

## Stage 8: Review, Archive & Closeout

1. **Archive**: sync delta specs (`openspec-sync-specs` if installed, else via archive) and run `openspec-archive-change` (on failure, never manually edit `openspec/` — stop and report). Confirm main-specs update and archive move in git diff.
2. **Pre-delivery**: run `observability-advisory-discipline` (`stage=pre-delivery`; silent if unconfigured; runtime write exempt).
3. **Deliver & closeout** (strict order): `delivery-discipline` (optional commit + PR/MR) → `feature-branch-closeout` → on merge (or direct user merge command), load `merge-discipline` and run Part `A→B→R→C→D` (checklist in `merge-discipline/reference.md`; keep/continue skips merge discipline).
4. **Retrospective**: load `learn-and-improve` (normal archived OpenSpec artifacts bypass sediment-value gate; AI knowledge files require explicit user request). Output per [`reference.md`](reference.md) § Stage 8.
