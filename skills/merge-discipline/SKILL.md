---
name: merge-discipline
version: "1.12.0"
user-invocable: true
description: "Hard gate before merging into a protected branch: read-only preflight, ONE batch decision sheet (rebase, coverage, review depth, squash, branch delete), Parts A→B→R→C→D (archive, rebase, pr-code-review, coverage, squash + tip-pin), and post-merge workspace sync. Triggers: 「合并 tip」「merge tip」「合并纪律」「合并决策单」「先 archive 再 merge」「合并前门控」「合并前 rebase」 / merge discipline, merge decision sheet. Do NOT skip on direct merge MR."
dependencies:
  - pr-code-review
---

# Merge Discipline

Hard gate for **any** merge into a protected branch (`glab mr merge` / `gh pr merge` / `git merge <target>`), whether from `feature-branch-closeout` (after merge is selected) or a **direct user merge command** (never skip; "keep/continue" does not trigger). If frontmatter dependency `pr-code-review` is missing, abort per [`BRANCHES.md`](BRANCHES.md) §1.

**Disclosed references**:
- Pre-merge checklist, decision-sheet template, surface allow/deny table, depth ladder, sensitive globs/keywords: [`reference.md`](reference.md)
- Detailed commands, Part A/C audit templates, squash table, workspace sync, integration guide: [`BRANCHES.md`](BRANCHES.md)

**Strict execution order**: **Merge decision sheet (preflight + one batch) → Part A (archive gate) → Part B (rebase) → Part R (PR code review) → Part C (coverage) → Tip check → Part D (squash + tip pinning) → merge → workspace sync.**

## Merge Decision Sheet (Preflight → One Batch → Execute)

1. **Preflight (read-only)**: gather verifiable facts — **A** active OpenSpec association; **B** `BEHIND` & `CONFLICTS`; **C** `coverage-gate` (`unset ≡ ask`, not `auto`); **R** `pr-review-gate` (and ladder recommendation if `ask`); **D** commit list, squash recommendation, collapse pre-check.
2. **One batch form** (exempt from `clarifying-question-discipline` one-question-per-turn): ask every pending preference in **one turn** with options, **Recommended**, and one-line rationale ([`reference.md`](reference.md)「Merge decision sheet」). Include only items needing human input: Archive (if Part A blocks), Rebase (`BEHIND>0` or `CONFLICTS>0`), Coverage (`ask`/unset), Review (`ask`), Squash (≥2 commits & no collapse), optional Delete (only if another item is present). If empty, state conclusions in one line and proceed. Never answer on the user's behalf (including auto-mode hosts).
3. **Execute & mid-flight pauses**: consume sheet answers without re-asking. A same-attempt rebase continues `R → C → D` (re-running detection on the new tip, reusing answers). Mid-flight failures pause separately: Part R fail / 3-round cap, coverage fail / crash / analyzer missing, rebase abort, tip-check mismatch, ancestor `MISSING`, ff-blocked sync. A CI wait ends the attempt (next merge restarts from Part A).

## Part A — OpenSpec Archive Association Gate

Association hits if (1) PR/branch diff contains active `openspec/changes/<name>/` (outside `archive/`) or (2) a session-bound change is still active in `openspec list` ([`BRANCHES.md`](BRANCHES.md) §2).
- **Not associated / already archived** → Part B.
- **Associated and active** → **block merge**; require archive (sync main specs + move to `openspec/changes/archive/`) on the **same source tip**, then restart from Part A. Direct merge commands MUST run Part A; user may force-continue only via explicit skip 留痕 (never recommend a post-merge docs MR while still open & active).

## Part B — Rebase / Conflict Pre-Check

Run read-only `git fetch origin <target-branch>`, compute `BEHIND` and `CONFLICTS` via `git merge-tree` ([`BRANCHES.md`](BRANCHES.md) §3).
- `BEHIND=0` and `CONFLICTS=0` → Part R.
- `BEHIND>0` or `CONFLICTS>0` → consume sheet's **Rebase** answer (no auto-rebase). On confirm, rebase source branch only (delegate conflicts to `git-conflict-resolve`, `mode=rebase`), push `--force-with-lease`, and continue `R → C → D` without waiting for CI (max 1 rebase per attempt).

## Part R — PR Code Review (Strong Dependency: `pr-code-review`)

Scan `AGENTS.md` then `CLAUDE.md` (first match wins) for `pr-review-gate:\s*(always|never|ask|non-code-light|auto)\b` (unset ≡ `auto`):
- `always` → `depth=full`; `never` → skip with 留痕; `ask` → sheet **Review** item (Recommended = ladder).
- `auto` (or unset) → classify three-dot changed paths via [`reference.md`](reference.md)「Non-application-code surface」 + run scale/risk escalation (`>400` lines or `>20` files; breaking-change regex `migration|schema|breaking|API contract|deprecat`; prior Part R fail on this tip / post-fail re-entry; sensitive path/keyword in `reference.md`). Any hit → `full`, else `light` (including application-code).
- `non-code-light` → non-application-code stays `light`; application-code runs the same scale/risk ladder.

Invoke `pr-code-review` at selected `depth` (Standards∥Spec, confidence ≥80).
- **Pass** (neither axis has ≥80 Critical/Important) → write clean-pass 留痕 → Part C.
- **Fail** → **block Part C**. Source-tip fixes alone do NOT unlock Part C: re-resolve depth (post-fail re-entry → `full`) and re-run `pr-code-review` on the new tip (each run = 1 round, **cap = 3 rounds**, then pause for continue-1-round / accept-residual 留痕 / abort), or user explicit skip 留痕.

**Mandatory Part R 留痕** (every exit MUST record `tip=<full sha of origin/<source> at exit>`):
- Clean pass: `【PR code-review 门控通过】tip=<sha>。时间：<ISO>。PR：<id>。depth=<light|full>。`
- User skip: `【PR code-review 门控跳过】用户显式跳过 Part R（pr-code-review）。tip=<sha>。时间：<ISO>。决策人：用户。PR：<url or id>。`
- Accept residual: `【PR code-review 残留接受】用户在 Part R 轮次封顶后接受残留 ≥80 Critical/Important。tip=<sha>。时间：<ISO>。决策人：用户。PR：<url or id>。轮次：<n>。`
- Preference `never`: `【PR code-review 门控跳过】工程偏好 pr-review-gate: never。tip=<sha>。时间：<ISO>。决策人：项目配置。`

## Part C — Coverage Gate

Runs read-only after Part R satisfaction 留痕. Scan `AGENTS.md` then `CLAUDE.md` for `coverage-gate:\s*(always|never|ask|auto)\b` (unset ≡ `ask`, not `auto`):
- `ask` → consume sheet **Coverage** answer (never auto-run); `always` → run; `never` → skip with 留痕.
- `auto` → apply four-cell ([`reference.md`](reference.md)「Coverage auto four-cell」; exclude Part R's `post-fail re-entry` signal): skip with `auto-skip` 留痕 ONLY when surface is `non-application-code` or empty (`changed-paths=0` and classify succeeded) with NO scale/risk hit (`>400` lines, `>20` files, breaking regex, sensitive table); run on application-code, any scale/risk hit, or classify failure.

When running, follow [`BRANCHES.md`](BRANCHES.md) §4 (`test-coverage-analyzer` check, `--base`, decision matrix & audit templates). `never`, user-explicit skip, and `auto-skip` are **not** implicit misses.

## Tip Check Before Part D (Fail-Closed)

After Part C continues and before Part D:
1. Latest Part R satisfaction 留痕 MUST contain `tip=` (missing → do **not** enter Part D).
2. Run `git fetch origin <source-branch>` and verify `T_trace` (留痕 sha) == `T_tracking` (`origin/<source-branch>`) == `T_pr` (platform head) == `T_local` (`refs/heads/<source-branch>` when present).
3. Any read failure or SHA mismatch (e.g. tests added during Part C pause) → do **not** enter Part D; start a new merge attempt from Part A.

## Part D — Squash Decision, Tip Pinning & Workspace Sync

1. **Step 0 — Squash decision**: check collapse pre-check (1 commit ahead → no-squash; single permitted platform method → adopt it). For ≥2 commits without collapse, consume sheet **Squash** answer (re-list commits before executing; never auto-select; details in [`BRANCHES.md`](BRANCHES.md) §5).
2. **Steps 1–4 — Tip pinning**: pin merge to `T_trace` (`--sha` / `--match-head-commit`; bare merge forbidden); never trust an instant `Pipeline succeeded` after a fresh push; run mandatory post-merge ancestor check (`git merge-base --is-ancestor "$MERGE_SHA" origin/<target>` — `MISSING` blocks completion/writeback). Strategy A (same-tip archive) is default; Strategy B (backfill docs MR) is recovery only.
3. **Post-merge workspace sync**: after ancestor check passes, sync local `<target>` (resolved from MR base) and honor sheet **Delete** choice per [`BRANCHES.md`](BRANCHES.md) §5.

## Mode Lifecycle

Presenting the sheet, running coverage after opt-in, or running a user-confirmed rebase are merge sub-steps (do not revert auto mode). Any gate pause/block/abort interrupts the merge flow and reverts auto mode to manual.
