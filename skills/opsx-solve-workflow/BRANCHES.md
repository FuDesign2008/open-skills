# OPSX Solve Workflow — Conditional Branches & Guardrails

Load only the section matching the current turn's condition.

## §1 Path Selection & Stage-to-Artifact Mapping

Pick and declare a path before continuing (upgrade `Lean → Incremental → Full` if scope expands; manual mode confirms upgrades):

| Path | Fits | Requirements |
|---|---|---|
| Full | Brand-new feature, complex module, fuzzy requirements | Stages 1–8 in full |
| Incremental | Existing-behavior change, refactor, ordinary bug | Stages 1–8; proposal/spec may stay lean |
| Lean | Hotfix, small high-certainty change | Keep proposal, delta spec, tasks, verification, archive — never skip verification |

| Stage | OpenSpec landing spot | Code writes |
|---|---|---|
| 1. Clarify | Analysis only (no artifact) | Forbidden |
| 2. Analyze | Analysis only (conclusions land in `proposal.md` at Stage 3) | Forbidden |
| 3. Explore | `proposal.md` + `specs/<capability>/spec.md` (`openspec-continue-change`) | Forbidden |
| 4. Review | `design.md` (`openspec-continue-change`) | Forbidden |
| 5. Plan | `tasks.md` (`openspec-continue-change`) | Forbidden |
| 6. Execute | `tasks.md` checkboxes (`openspec-apply-change`) + tests (`test-suite-ensure`) | Allowed |
| 7. Verify | Verification conclusions (`openspec-verify-change` or `openspec validate`) | Forbidden |
| 8. Archive | `openspec/specs/` + `openspec/changes/archive/` (`openspec-archive-change`) | Archive/docs only |

If the user asks to "just analyze, don't persist", output stage conclusions only and skip writing artifacts.

## §2 Stage 1 Exceptions & Domain Routing

- **Read/Grep exceptions**: forbidden in Stage 1 unless the user message includes `@file-path`, pastes a code snippet, or explicitly names a function/class + file. Read **only** the referenced lines; emit zero technical-analysis conclusions in Stage 1.
- **Performance domain routing**: if the problem is performance-domain (slow / jank / resource growth), suggest `perf-optimize-workflow` (evidence-gated paradigm; analysis output can still land in OpenSpec per this workflow). Informational reference, not a dependency.

## §3 Unattended `ai-proxy` Exits & Stop-Point Forecast

When this-run contract or task card records `Stage-exit policy: ai-proxy` (auto carrier; queue child is sufficient but not required), each manual exit becomes a proxy checkpoint per `ai-proxy-discipline` (thin freeze lives there). Pre-execution approval uses the proxy's bounded pre-authorization instead of `design-approval-gate`'s bare auto escape; merge, irreversible, and protected-branch decisions stay human-only (park + ticket).

**Stop-point forecast**:
- Starting with a frozen contract → open with a forecast table before analysis (every manual exit × covered-by-frozen-decisions vs will-form-a-new-ticket).
- Overlay requested mid-run → after thin freeze, output a forecast of **remaining** exits and continue the current stage (do not restart from analysis).

## §4 Figma Pixel Fidelity (`figma-pixel-implement` & `figma-pixel-verify`)

Triggered when the goal, card, issue, or plan contains `figma.com` or `node-id=`, or the user asks for pixel restore (像素级还原):
- **Stage 6**: load `figma-pixel-implement` and follow it. Keep pixel rows hard (not soft/human even when behavior is also checked; text/visibility/list-length probes do not pass pixel rows). If the text also contains `参考` / `match the existing` / `same as`, pass that fact into verify so the named control's interaction states become rows. Incomplete without a durable inventory+spec path in the target repo; continues into `figma-pixel-verify` in the same run until overall PASS or measurement cannot run.
- **Stage 7**: load `figma-pixel-verify` (also when alignment checking is requested without same-run implement). Missing measured report or spec-gap FAIL blocks Stage 7 (re-enter implement). Passes only when overall status is PASS (accepted residuals included), channel is laid-out (`storybook`, `isolated-harness`, `preview`, `full-app`, or `layout-probe`), and `scripts/check-figma-verify-report.mjs` exits 0.

## §5 Role Dispatch via `leader` (When Role Contract Exists)

When `.claude/agents/_contract.md` (project wins) or `~/.claude/agents/_contract.md` exists:
- **Before Stage 4 review**: dispatch `leader` at `escalated` tier with `Phase: design` and `Artifacts` including `openspec/changes/<change-name>/design.md`; fail-closed-accept the leader card. Reuse/merge subordinate design docs instead of blank-rewriting.
- **Stage 7 verify**: dispatch `leader` with `Phase: verify` and fail-closed-accept; host-owned OpenSpec/engineering/Figma checks still run.
- If no role contract exists at either path, run host-owned checks only.

## §6 Frozen-Card Verification Evidence Format

When this turn's dispatch inlines a frozen task card, the Stage 7 verification report must include: problem, cause, completed fix, and an evidence list. Each evidence item is either an opened-UI check citing a `.png`/`.jpg`/`.jpeg`/`.webp` path (inspected per `completion-evidence-discipline` before supporting the check; missing/empty image is pending, never invented) or a non-UI check citing the command and short output summary.

## §7 OpenSpec Guardrails & Non-Blocking Review Issues

- **Exact native OPSX skill names**: only `openspec-new-change`, `openspec-continue-change`, `openspec-apply-change`, `openspec-archive-change` (plus optional `openspec-verify-change` / `openspec-sync-specs`). Read each native skill's `SKILL.md` before calling.
- **Delta-spec format**: `## ADDED` / `## MODIFIED` (copy full existing requirement block before editing) / `## REMOVED` / `## RENAMED Requirements`; every requirement heading `### Requirement: <description with SHALL or MUST>` with at least one `#### Scenario:` block.
- **Non-blocking Stage 4 issues** (owned by `solution-review` / `code-design-review`): low-risk items with mitigation, non-structural style preferences, deferrable non-structural perf tweaks, explicitly accepted Prudent-Deliberate debt with repayment plan.
- **Minimum success criteria**: `proposal.md`, `specs/<capability>/spec.md`, `design.md`, `tasks.md` all created; all tasks checked off; `test-suite-ensure` passed; OpenSpec & engineering verification passed; archived (or active with stated reason).
