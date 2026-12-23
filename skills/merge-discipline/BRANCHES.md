# Merge Discipline — Detailed Commands, Audit Templates & Integration Guide

Load only the section needed during execution. Core gates and decision matrices live in `SKILL.md`; preflight sheet template, surface allow/deny tables, and depth ladder live in `reference.md`.

## §1 Missing Dependency Notice (Prerequisite Check)

On load, if any frontmatter dependency (`pr-code-review`) is missing, abort immediately (no silent degrade) and print:

```text
⚠️ merge-discipline is missing a strong dependency and cannot run

【Missing skill(s)】
- <name>: <one-line purpose>

【Install】
Install each missing skill by name (preferred — one line per missing skill):
  npx skills add FuDesign2008/open-skills -g --skill <name> --yes
Or install every open-skills skill:
  npx skills add FuDesign2008/open-skills -g --skill '*' --yes

Re-trigger merge after installing.
```

## §2 Part A — OpenSpec Association Commands & Audit Templates

```bash
# Diff hit (adapt for GitLab/platform)
gh pr diff <id> --name-only | grep -E '^openspec/changes/[^/]+/' | grep -v '^openspec/changes/archive/'
# Session hit
openspec list --json
```

Audit templates (PR description + `design.md` Verification Notes):
- User explicit skip: `【OpenSpec archive 门控跳过】用户显式跳过，关联 change 仍为 active。时间：<ISO>。决策人：用户。change：<name>。`
- Implicit miss: `【OpenSpec archive 门控漏跑】合并已发生但 Part A 未运行。时间：<ISO>。漏跑阶段：<合并前/合并后>。`

## §3 Part B — Rebase Detection & Execution Commands

```bash
git fetch origin <target-branch>
BEHIND=$(git rev-list --count HEAD..origin/<target-branch>)
BASE=$(git merge-base HEAD origin/<target-branch>)
CONFLICTS=$(git merge-tree "$BASE" HEAD origin/<target-branch> | grep -c "^changed in both")

# On user confirmation from sheet (source branch only — never rewrite protected target):
git rebase origin/<target-branch>
# On conflict: delegate to git-conflict-resolve (mode=rebase); on abort leave mid-rebase for human
git push --force-with-lease origin <source-branch>
```

Loop bound: at most one rebase per merge attempt; after push, the same attempt continues `R → C → D` (re-running detection on the new tip, reusing sheet answers) without waiting for CI. A pause taken to wait for CI ends the attempt; the next merge restarts from Part A.

## §4 Part C — Coverage Analyzer Steps & Audit Templates

1. **Pre-detection (when decision is run)**: if `test-coverage-analyzer` is unavailable, print `"gate unavailable: test-coverage-analyzer not detected"`, write env-gap 留痕, and pause for user decision.
2. **Construct `--base`**: `gh pr view --json baseRefName -q .baseRefName` or `glab mr view <iid> -F json | jq .target_branch` → `--base <target>` (bare branch name). On failure, omit `--base` and warn. Multi-repo MR: run per repo; any failure pauses overall.
3. **Run (read-only)**: `python3 "<SKILL_DIR>/scripts/analyze_coverage.py" "<project-root>" [--base <target>]` (read `test-coverage-analyzer/SKILL.md` first).
4. **Outcomes**: pass → tip check → Part D (manual prompts re-confirm); below threshold / crash / exit 1 / no tests → pause for user (adding tests moves tip and fails the later tip check); should-run implicit miss → pause & rerun (or write miss 留痕 if already merged).

Audit templates (PR description + `design.md` Verification Notes):
- User explicit skip: `【覆盖率门控跳过】用户显式跳过，未运行 test-coverage-analyzer。时间：<ISO>。决策人：用户。`
- Project preference `never`: `【覆盖率门控跳过】工程偏好 coverage-gate: never。时间：<ISO>。决策人：项目配置。`
- Auto skip: `【覆盖率门控跳过】coverage-gate: auto。surface=<non-application-code|empty>。lines=<n>。files=<n>。large=<ok|hit>。breaking=<ok|hit>。sensitive=<ok|hit>。时间：<ISO>。决策人：项目配置。`
- Env gap: `【覆盖率门控跳过】未检测到 test-coverage-analyzer skill，门控不可用。时间：<ISO>。决策人：系统（环境缺漏）。`
- Implicit miss: `【覆盖率门控漏跑】合并已发生但门控未运行（应跑未跑）。时间：<ISO>。漏跑阶段：<合并前/合并后>。`

## §5 Part D — Squash Classification, Tip-Pin Commands & Workspace Sync

**Step 0 commit classification** (≥2 commits, no collapse pre-check):
- Atomic commits with standalone value (feature / reviewable enhancement / archive) → **No-squash**
- Trivial accumulation (fixup / typo / wip / CI-retry noise) → **Squash**
- Source branch will keep receiving development → **Lean no-squash**

Before executing, re-list commits (`gh pr view <id> --json commits` / `glab mr commits <id>`) and note any change from preflight.

**Steps 1–4 commands**:
```bash
MERGE_SHA="$T_trace"
# GitLab: glab mr merge <id> --sha "$MERGE_SHA" [--squash] -y
# GitHub: gh pr merge <id> --match-head-commit "$MERGE_SHA" [--merge|--squash]
# (Bare merge without tip pin is forbidden; if CLI lacks tip-pin flag, wait for that tip's pipeline.)

# Step 3 mandatory ancestor check:
git fetch origin <target>
git merge-base --is-ancestor "$MERGE_SHA" origin/<target> && echo OK || echo MISSING
```

- **Strategy A (default)**: open MR + archived/unassociated OpenSpec change → merge on same tip with tip pinned.
- **Strategy B (recovery only)**: implementation MR already merged accidentally while archive is pending → open separate docs MR with 留痕 (never recommend while MR is still open & active — that is Part A block).

**Post-merge workspace sync** (resolve `<target>` from MR base metadata, never assume `main`/`master`):
1. Target exists locally → `git checkout <target> && git pull --ff-only origin <target>`; report one sync line.
2. Target missing locally → give `git fetch origin <target>:<target>`.
3. Fast-forward blocked → report divergence and hand decision to user (never rebase/force-update silently).
4. Delete merged source branch (local + remote) if sheet **Delete** chose delete; if no sheet was shown, offer deletion as a non-blocking follow-up.

## §6 Integration Guide (For Referencing Workflows)

- Keep only your stage ordering line (`archive → branch-closeout → merge-discipline(A→B→R→C→D) → merge → writeback`), a one-line pointer to this skill, and 1–2 key red flags. Do not copy Part steps or `reference.md`'s pre-merge checklist inline.
