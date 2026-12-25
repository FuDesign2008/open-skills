# OPSX Jira Fix Workflow — Conditional Branches, Tables & Guardrails

Load only the section matching the current turn's condition.

## §1 Record Model, Tool Constraints, Mode Table & Difficulty Grading

Never create an extra local runtime directory; all records land in `openspec/changes/<change-name>/`, Jira, and PR/MR.

| Stage | Allowed | Forbidden |
|---|---|---|
| 0 Prerequisite | Read, Grep, Glob, read-only Bash, read-only Jira API | Edit, Write, Git writes |
| 1 Read Jira | Jira API, `jira-read`, Read, OPSX create change, worktree gate | Business-code edits/writes |
| 2 Analyze | Read, Grep, WebSearch; registered `analysis-core` §1 temp edits | Fix implementation edits |
| 3 Create change | Native OPSX skills, Write artifacts | Business-code edits |
| 4 Explore & review | Read, Grep | Business-code edits/writes |
| 5 Plan | Read, Write (`tasks.md` only) | Business-code edits |
| 6 Execute | Edit, Write, Bash, Git, tests (align Node via `node-version-discipline`) | Skipping verification/checkboxes |
| 7 Verify | Read, test Bash, `openspec-verify-change` | Business-code edits/writes |
| 8 Submit & close | Git, Jira API, OPSX skills, Bash (`test-coverage-analyzer` if Part C runs) | Skipping archive or Jira writeback |

**Mode differences**:
- Stage 0 dirty Git: Manual prompts user; Auto stashes.
- Stage 4 solutions: Manual pauses for pick; Auto picks best.
- Stage 5 plan: Manual pauses; Auto advances on Easy/Medium, pauses on Hard/Very hard.
- Stage 7 verify: Manual pauses; Auto auto-retries up to 2 rounds on fail, then pauses.

**Difficulty grading & path** (upgrade path if scope expands):
- **Easy** (≤3 files, clear root cause) → Lean path (lean proposal/specs; never skip verification).
- **Medium** (4–10 files, mostly clear) → Incremental path (full artifacts).
- **Hard** (high risk / broad impact) → Full path; pause after Stage 5.
- **Very hard** (unknown root cause, architecture/schema/API contract/cross-repo) → Full path; Auto aborts, Manual requires second confirmation.

## §2 Unattended `ai-proxy` Exits & Stop-Point Forecast

When this-run contract or task card records `Stage-exit policy: ai-proxy` (auto carrier; queue child is sufficient but not required), each manual stop becomes a proxy checkpoint per `ai-proxy-discipline` (thin freeze lives there). Merge, irreversible, protected-branch, and QA-owned Jira statuses (`验证通过` / `关闭`) stay human-only (park + ticket). Developer-owned transitions in `jira-status-lifecycle` still run.

**Stop-point forecast**: if starting with a frozen contract, open with a forecast table before analysis (every manual exit × covered-by-frozen-decisions vs will-form-a-new-ticket). If overlay is requested mid-run, output a forecast of remaining exits after thin freeze and continue the current stage.

## §3 Queue-Child Mode (`goal-driven-queue` Dispatch)

Only when invoked with explicit `queue-child` flag (never guessed):
- Card's goal carries the Jira link; frozen-decisions block supplies Stages 0–1; `Stage-exit policy` rides along; open with a stop-point forecast.
- **Terminal is archive + PR-open**: archive the OpenSpec change (never deferred), then stop at PR open — merge and post-merge Jira writeback stay deferred to human (before-analysis claim in `jira-status-lifecycle` still runs). Independent use without the flag keeps native archive → delivery → closeout → merge → writeback.
- Write queue relationship-pass notes as `## Related Issues` in `design.md`.
- **Completion report**: include problem, cause, completed fix, and an evidence list (opened-UI checks citing `.png`/`.jpg`/`.jpeg`/`.webp` inspected per `completion-evidence-discipline` — missing/empty is pending, never invented; non-UI checks citing command + short output summary).

## §4 Figma Pixel Fidelity (`figma-pixel-implement` & `figma-pixel-verify`)

Triggered when goal, card, issue, or plan contains `figma.com` or `node-id=`, or user asks for pixel restore (像素级还原):
- **Stage 6**: load `figma-pixel-implement` and follow it. Keep pixel rows hard (text/visibility/list-length probes do not pass pixel rows). If text also contains `参考` / `match the existing` / `same as`, pass that fact into verify. Incomplete without a durable inventory+spec path; continues into `figma-pixel-verify` until PASS or measurement cannot run.
- **Stage 7**: load `figma-pixel-verify` (also when alignment checking is requested without same-run implement). Missing measured report or spec-gap FAIL blocks Stage 7. Passes only when overall status is PASS (accepted residuals included), channel is laid-out (`storybook`, `isolated-harness`, `preview`, `full-app`, or `layout-probe`), and `scripts/check-figma-verify-report.mjs` exits 0.

## §5 Role Dispatch via `leader` (Stage 4 Design)

After Stage 4 solution selection and before review: when `.claude/agents/_contract.md` (project wins) or `~/.claude/agents/_contract.md` exists, dispatch `leader` at `escalated` tier with `Phase: design` and `Artifacts` including `openspec/changes/<change-name>/design.md`; fail-closed-accept the leader card. Otherwise continue with host-owned checks.

## §6 Stage 8.4 Jira Writeback Field Map, Batch & Guardrails

Pass these fields to `jira-status-writeback` (SOP owned there; `jira-wiki-markup` composes Wiki `body`; never pass comment via `jira_transition_issue`'s `comment` parameter or transition to closed/verified):
- `Target branch`: merged PR/MR base ref (from `merge-discipline` resolution)
- `Fix branch / Commit / PR/MR URL`: fix branch / merged tip SHA / PR/MR link
- `Root cause`: Stage 2 root-cause summary
- `Fix summary`: fix approach
- `Changed files`: changed-file list
- `Verification`: Stage 7 verification scenarios
- `Extra`: OpenSpec change path, risk, or QA follow-up items

**Batch OPSX Jira fixes**: use `opsx-jira-fix-queue` (enqueues into `goal-driven-queue` with `Engine: opsx-jira-fix-workflow`).
**Minimum success criteria**: proposal / delta specs / design / tasks created via exact native `openspec-*-change` skills (`design.md` includes Jira Context / Root Cause / Options / Risk / Verification Notes); PR/MR created/updated; Jira commented & transitioned to fixed (if permitted); OpenSpec archived; verification evidence recorded.
