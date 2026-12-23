# Solve Workflow — Conditional Branches

Disclosed branch rules for [`SKILL.md`](SKILL.md). Load only the section triggered by the current run.

## 1. Path Selection (Stage 1)

Declare one path when confirming the problem in Stage 1; upgrade if scope grows (`Lean → Incremental → Full`, requiring user confirmation in Manual mode):

| Path | Scope | Adjustment |
|---|---|---|
| **Full** | New features, multi-module work, ambiguous requirements | Run stages 1–8 in full |
| **Incremental** | Behavior changes, refactors, ordinary bugs | Run stages 1–8 with lean solution/plan |
| **Lean** | Hotfixes, single-file high-certainty edits | Stage 3 may give 1 solution + risk note; Stage 5 may fold into Stage 3. Stages 7 and 8 still run in full |

## 2. Stage 1 Exceptions & Domain Routing

- **Read exception**: Stage 1 forbids exploratory Read/Grep, except reading the exact file/lines when the user passes `@file-path`, pastes a snippet, or names a `symbol + file`. Use the read strictly to restate the problem — never include root-cause or fix conclusions.
- **Performance domain**: if the problem is slow/jank/resource-growth, suggest `perf-optimize-workflow` (its analysis output can feed back into `solve-workflow` for execution).

## 3. Unattended `ai-proxy` Overlay

Active when the run contract or task card sets `Stage-exit policy: ai-proxy` (auto carrier; thin freeze required per `ai-proxy-discipline` before occupancy).
- Every Manual stop point becomes a bounded proxy checkpoint.
- Pre-execution approval uses the proxy's bounded pre-authorization instead of `design-approval-gate`'s bare auto escape; merge, irreversible, and protected-branch decisions stay human-only (park + ticket).
- **Stop-point forecast**: if starting with a frozen contract, forecast every manual exit (`covered` vs `new ticket`) before Stage 2; if requested mid-run, forecast remaining exits after thin freeze and continue the current stage without restarting.

## 4. Figma Pixel Fidelity Branch (Stages 6 & 7)

Triggered when the goal, card, issue, or plan contains `figma.com` or `node-id=`, or the user requests pixel restore (「像素级还原」).
- **Stage 6**: load `figma-pixel-implement` and follow it into `figma-pixel-verify` in the same run until overall PASS or the measurement command cannot run. Keep pixel rows hard (text/flag/length probes do not pass them); if text also contains `参考` / `match the existing` / `same as`, pass that into verify so the named control's interaction states become rows. Incomplete without a durable inventory + spec path in the target repo.
- **Stage 7**: load `figma-pixel-verify` (also when alignment checking is requested without same-run implement). Stage 7 passes only when the Verify section reports overall PASS on a laid-out channel (`storybook`, `isolated-harness`, `preview`, `full-app`, or `layout-probe`) and `figma-pixel-verify/scripts/check-figma-verify-report.mjs` exits `0`. A missing report or spec-gap FAIL returns to Stage 6.

## 5. Role Dispatch via `leader` (Stages 3→4 and 7)

When a role contract exists at project `.claude/agents/_contract.md` or user `~/.claude/agents/_contract.md` (project wins):
- **After Stage 3 selection (before Stage 4)**: dispatch `leader` (`escalated` tier, `Phase: design` + goal/artifacts/constraints/acceptance) and fail-closed-accept its aggregated card.
- **Start of Stage 7**: dispatch `leader` (`Phase: verify` + working-tree diff + requirement artifacts) and fail-closed-accept its card before running host checks.
- If no role contract exists at either path, continue with host-owned checks only.

## 6. Frozen Task Card Evidence Format (Stage 7)

When this turn's dispatch inlines a frozen task card, the Stage 7 verification report must include: problem, cause, completed fix, and an evidence list where each opened-UI check cites a `png`/`jpg`/`jpeg`/`webp` path (missing/empty image = Pending, never invent) and each non-UI check cites the command and short output summary.
