---
name: solve-workflow
version: "1.35.0"
user-invocable: true
description: "Eight-stage PDCA workflow (clarify → analyze → explore → review → plan → execute → verify → retrospect) with Manual, Auto, and ai-proxy modes. Triggers — 「明确问题」「分析问题」「探索方案」「审查方案」「制定计划」「执行计划」「检查验证」「复盘改进」(alias「回顾总结」)、「自动模式」「自动解决」「ai-proxy 模式」 / clarify, analyze, explore solutions, review, plan, execute, verify, retrospective. Do NOT use for single-line edits or quick Q&A."
dependencies:
  - solution-review
  - code-design-review
  - hybrid-debug
  - runtime-evidence-debug
  - browser-debug-toolkit
  - learn-and-improve
  - workflow-mode-lifecycle
  - clarifying-question-discipline
  - known-issue-research
  - competitive-research
  - analysis-core
  - test-suite-ensure
  - node-version-discipline
  - staged-review-flow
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

# Eight-Stage Problem-Solving Workflow

Eight-stage PDCA host for bugs, refactors, and feature work. Skip for trivial single-step edits.

**Disclosed references** (load only when hit):
- Stage output templates & Stage 8 coverage reminder: [`reference.md`](reference.md)
- Conditional branches (Path selection, Stage 1 exceptions/perf routing, `ai-proxy` exits, Figma pixel branch, `leader` role dispatch, frozen-card evidence): [`BRANCHES.md`](BRANCHES.md)

## Companion

For **制定计划** and **执行计划** slices only, prefer Superpowers `writing-plans`, `executing-plans`, and `subagent-driven-development` when installed. This skill remains the full eight-stage PDCA host. See `docs/COMPANION_SKILLS.md`.

## Modes & Lifecycle

Follow `workflow-mode-lifecycle` for mode transitions and automatic revert to Manual on completion, abort, or review-cap pause:
- **👤 Manual** (default): pause at each stage exit marked `[Stop]` until the user confirms.
- **🤖 Auto** (「自动模式」「自动分析」「自动解决」): skip Stage 1 and advance through Stage 8; pause only if Stage 4 exceeds 3 review rounds.
- **overlay** (「ai-proxy 模式」「AI 代理模式」「切换 ai-proxy」; wins over naked Auto): auto carrier with bounded proxy checkpoints per [`BRANCHES.md`](BRANCHES.md) §3 and `ai-proxy-discipline`.

## Stage 1: Clarify the Problem (Read-Only, No Code Exploration)

- **[🤖 Auto]** Skip to Stage 2 using user input as the confirmed problem.
- **[👤 Manual]** Restate the problem, extract goal/constraints/background/expected outcome, declare a Path (`Full` / `Incremental` / `Lean`, [`BRANCHES.md`](BRANCHES.md) §1), and break down independent subsystems if needed.
- Ask open questions via `clarifying-question-discipline` (one question per turn) and align domain terms via `domain-language-discipline`.
- Read/Grep forbidden except user-referenced paths/snippets ([`BRANCHES.md`](BRANCHES.md) §2); output no technical conclusions. Format: [`reference.md`](reference.md) § Stage 1.
- **[Stop]** Wait for explicit user confirmation before Stage 2.

## Stage 2: Analyze the Problem

Load `analysis-core` and run its §§1–3 (single source of truth for temporary-change gate, runtime-evidence debugging, and research routing). Mapping:
- `{next-stage}` = stage 3 "Explore Solutions"
- `{root-cause step}` = step 5 "Root cause"; `{impact-assessment step}` = step 7 "Impact"; `{upstream-eval step}` = step 6 "Upstream dependency fix evaluation"

When the expected outcome is user-visible or user-operable, that same load runs `competitive-research` per `analysis-core`. Close with the `analysis-core` §5 analysis gate output block (missing block blocks Stage 3), then advance to Stage 3.

## Stage 3: Explore Solutions (Read-Only)

- If direction is still foggy, run `decision-fog-discipline` before listing solutions.
- **Architecture-boundary precheck** (cross-process/cross-layer candidates only): before weighing short-term cost, verify (1) runtime initialization location, (2) boundary legality (bundler static pre-scan defeats dynamic `require`/`import`), and (3) capability ownership; surface the boundary verdict with the comparison table (methodology: `code-design-review` Layer A).
- Present 2–5 YAGNI solutions (core idea, files/modules, difficulty/risks/fit) and end with one comparison table (`Solution | Description | Pros | Cons | Complexity | Recommendation`).
- **[🤖 Auto]** Select the best solution (thoroughness > best practice > code quality > smallest diff) and advance.
- **[👤 Manual] [Stop]** Wait for the user to choose a solution number.
- If a `.claude/agents/_contract.md` exists, dispatch `leader` (`Phase: design`) per [`BRANCHES.md`](BRANCHES.md) §5 before Stage 4.

## Stage 4: Review the Solution (Read-Only)

Load `staged-review-flow` and run its full review contract. Mapping: `{next-stage}` = stage 5 "Make a Plan"; `{artifact-sink}` = stage 4 review report ([`reference.md`](reference.md)); `{extra-dimensions}` = none; `{batch-overcap-behavior}` = `N/A`.
- **[👤 Manual] [Stop]** Wait for user verdict (`通过` / `修改方案` / `重选方案`).

## Stage 5: Make a Plan (Read-Only, No Bash)

Output the executable plan (target solution recap, file change list with locations, dependency-ordered steps, expected impact) per [`reference.md`](reference.md) § Stage 5. On「更新计划」「修订计划」「修改计划」, include change diff and reason.
- Run `observability-advisory-discipline` (`stage=plan`; silent if unconfigured; its preference/artifact write is exempt from the stage's Edit/Write restriction).
- **[👤 Manual] [Stop]** Wait for user confirmation before Stage 6.

## Stage 6: Execute the Plan

1. **Gates before first write**: satisfy `design-approval-gate`, load `git-worktree-discipline` (worktree gate), and evaluate context budget per `context-budget-discipline`.
2. **Figma branch**: if triggered (`figma.com` / `node-id=` / 像素级还原), follow [`BRANCHES.md`](BRANCHES.md) §4.
3. **Implement**: apply changes in plan order, flipping `[ ]` → `[x]` immediately per item.
4. **Tests**: follow `test-first-discipline` for behavior changes; separately run `test-suite-ensure` (`mode=advisory`) for uncovered business logic.
5. **Report & advance**: output the execution report (modified files, test steps, plan deviations, verification checklist) and auto-advance to Stage 7 when clean.

## Stage 7: Verify (Bash Allowed, No Edit/Write)

- If a role contract exists, dispatch `leader` (`Phase: verify`) per [`BRANCHES.md`](BRANCHES.md) §5; if resuming from a ledger, verify against ledger + artifacts per `context-budget-discipline`.
- Check: (1) Stage 1 goal achievement, (2) alignment with Stage 5 plan, (3) tests via `runtime-verification-discipline` (align Node via `node-version-discipline` for JS/TS), (4) functional & non-functional side effects, (5) end-to-end logic gaps, (6) `analysis-core` §4 debug-verify loop if Stage 2 used a debug skill, (7) Figma pixel verify per [`BRANCHES.md`](BRANCHES.md) §4 if applicable.
- Label every result honestly per `staged-review-flow` and `completion-evidence-discipline` (fresh current-turn evidence before pass claims). Before an opened-UI image supports the check, inspect it per `completion-evidence-discipline`. (Frozen-card evidence format: [`BRANCHES.md`](BRANCHES.md) §6.)
- Output format: [`reference.md`](reference.md) § Stage 7.
- **[Stop]** Wait for user confirmation before Stage 8 (or loop back for another fix cycle).

## Stage 8: Retrospective — 复盘改进（委托 `learn-and-improve`）

Run in order (Edit/Write limited to confirmed delivery/closeout or explicit user-requested doc/rule writes):
1. `observability-advisory-discipline` (`stage=pre-delivery`; silent if unconfigured; runtime write exempt).
2. `delivery-discipline` (optional commit + PR/MR; pass `{commit-context}` / `{pr-body-extra}` when useful).
3. `feature-branch-closeout` (closeout menu; merge delegates to `merge-discipline`).
4. `learn-and-improve` (retrospective and knowledge sediment; if goal unmet, loop back to Stage 2/3/4).
5. Output per [`reference.md`](reference.md) § Stage 8 (append non-gating coverage reminder per `reference.md` if applicable), and ask whether to generate a summary document.
