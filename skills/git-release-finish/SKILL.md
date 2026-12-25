---
name: git-release-finish
version: "2.4.0"
user-invocable: true
disable-model-invocation: true
description: "End-of-iteration Git release workflow: SemVer/manifest gate, remote-first tagging, main-branch & ff/protection fingerprint, MR/PR creation, conflict resolution, extra-file cleanup, and merge (single or multi-repo). Triggers — 「发版」「打tag」「发布版本」「release流程」「git-release」「release同步到另一个release」 / release a version, tag and merge, finish release branch. Do NOT use for non-Git VCS or starting a release branch (use git-release-start)."
---

# Git Release Finish

End-of-iteration release workflow (`git-release-start` ↔ `git-release-finish`): tag the release branch remote-first, fingerprint merge constraints, create & verify MR/PR into main, resolve conflicts via `git-conflict-resolve`, clean extra files, merge, and emit a release report. Git uses native commands; MR/PR uses the environment's platform CLI (`glab` / `gh` / `tea`).

**Disclosed references** (load when needed):
- Command recipes, triage scripts, unstall procedure, report template, recovery notes, L5 hook: [`references/phase-details.md`](references/phase-details.md)
- Fast-forward-only (`merge_method=ff`) cherry-pick flow: [`references/ff-cherry-pick.md`](references/ff-cherry-pick.md)
- Cross-release hash-sensitive sync: [`references/cross-release-sync.md`](references/cross-release-sync.md)

**Pre-conditions**: platform CLI authenticated; remotes reachable; canonical SemVer version confirmed with user. Every phase runs regardless of how "simple" the release looks.

## Multi-Repo Discipline (≥2 repos only)

- **M.1 — Explicit working-directory isolation**: prefix every command block with `cd <REPO_PATH> &&`; include a `Repo` column in every Phase 1/2/3/3.5 table.
- **M.2 — Cross-repo failure propagation**: if one repo hits an environment limit (`merge_method=ff`, protected release branch `push=No one`, CI gate failure, CLI auth expiry), immediately run that same check on all not-yet-merged repos.
- **M.3 — Parallel/serial boundary**: tagging, MR creation, and dry-runs run in parallel; **Phase 6 conflict resolution is strictly serial** (one conflicted worktree at a time).

## Execution Paths (Phases 0, 1.5, 3.5, 8 are Unconditional)

| Situation | Path (Phase 1.5 always runs between 1 and 2) |
|---|---|
| `merge-tree=0` and MR mergeable (no ff trap) | `0 → 1 → 1.5 → 2 → 3 → 3.5 → 4 → 5 → 5.5 → 8 → 9 → 10` |
| `merge-tree=0` but MR not mergeable | `0 → 1 → 1.5 → 2 → 3 → 3.5 → 4 → 5 → 5.5 → 6(rebase) → 8 → 9 → 10` |
| Conflicts > 0, source ≤ 3 commits & ≤ 1 conflicted file | `0 → 1 → 1.5 → 2 → 3 → 3.5 → 4 → 5 → 6(rebase) → 8 → 9 → 10` |
| Conflicts > 0, all other cases | `0 → 1 → 1.5 → 2 → 3 → 3.5 → 4 → 5 → 6(merge) → 7 → 8 → 9 → 10` |
| Phase 3.5 detects `ff` mode + non-fast-forward | `0 → 1 → 1.5 → 2 → 3 → 3.5(cherry-pick) → 8 → 9 → 10` (`references/ff-cherry-pick.md`) |

## Phase 0: Pre-Flight Health Check (Unconditional)

Scan worktree (L4a — prefer `git-conflict-resolve/scripts/check-conflict-markers.mjs --tracked`) and 30-day merge history (L4b `git log -S`, see [`references/phase-details.md`](references/phase-details.md)). Apply the **pair-first verdict**: a file is true residue only if it contains `^<{7,} ` / `^>{7,} ` / `^\|{7,} ` (pure `^={7,}$` lines alone are false positives). On true residue or non-empty L4b: **abort**, clean, and re-run before Phase 1.

## Phase 1 & 1.5: Tag Convention & Version Semantics Gate (Unconditional)

1. **Phase 1 — Tag convention**: inspect `git tag --sort=-version:refname | head -30` (check full list for multi-product prefixes like `desktop-` / `mobile-`). Follow the **most recent** convention per repo; confirm the per-repo tag table with the user.
2. **Phase 1.5 — Version & convention gate** (stop on any mismatch; never silently rewrite):
   - **1.5.1 Release branch**: version token (after `release/`) must be canonical SemVer (no leading zeros — e.g. reject `release/8.3.01`, propose `release/8.3.1`).
   - **1.5.2 Tag**: stripped tag version must be canonical SemVer and equal the release branch version.
   - **1.5.3 Manifest**: if root `package.json` has `version`, it must be canonical SemVer and equal the release version (else stop for user fix/explicit exception).
   - **1.5.4 Repo-local conventions**: read root `AGENTS.md` / `CLAUDE.md` / release docs; stricter repo-local rules override this skill's defaults.

## Phase 2: Create & Push Tag (Remote-First)

Per repo in parallel: `git fetch origin <RELEASE_BRANCH>`, capture `REMOTE_SHA=$(git rev-parse origin/<RELEASE_BRANCH>)`, abort if `<TAG_NAME>` already exists on remote. Create the tag anchored to `$REMOTE_SHA` (never unverified local HEAD) — prefer platform remote API; otherwise `git tag <TAG_NAME> $REMOTE_SHA && git push origin <TAG_NAME>`. Verify `git ls-remote` (dereferencing annotated tags `^{}`) equals `$REMOTE_SHA`.

## Phase 3 & 3.5: Main Branch & Environment Fingerprint (Unconditional)

1. **Phase 3 — Main development branch**: rank evidence (1) recent merge history into `master`/`main`/`develop`, (2) live `git ls-remote --symref origin HEAD` (check for stale HEAD lag), (3) `sync-release/*-to-<X>` & merged-MR target distribution, (4) user confirmation. **Active parallel branch check**: independent CI config or recent third-party commits mean a candidate is an active parallel branch, not a deprecated trunk — never clean it up; record its role in Phase 10. Confirm target table with user.
2. **Phase 3.5 — Environment fingerprint** (parallel per repo):
   - Query `merge_method` (GitLab) or `allow_merge_commit` / `allow_squash_merge` / `allow_rebase_merge` (GitHub; rebase-only acts like `ff`, see [`references/phase-details.md`](references/phase-details.md)).
   - Query `protected_branches` (`push_access_levels` / `merge_access_levels`). When `git-branch-protect` is available, run read-only `check-trunk` (never `set-trunk`) and report any mismatch.
   - Query CI merge gate (`only_allow_merge_if_pipeline_succeeds` or equivalent).
   - Run `git merge-base --is-ancestor origin/<TARGET> origin/<RELEASE>`. If `merge_method=ff` and **not** a descendant → **cherry-pick strategy** (`references/ff-cherry-pick.md`). If `merge_method=squash` → drop `--squash=false` in Phase 9 and record in Phase 10. If release is protected (`push=No one`) → mark "protected-branch fallback" for Phase 6. Align with user if ff or protection rules are non-default.

## Phase 4–5.5: MR/PR Creation, Dry-Run & Mergeability

- **Phase 4** (skip if Phase 3.5 chose ff cherry-pick): create MR/PR `<RELEASE_BRANCH> → <MAIN_BRANCH>`, title `Release <VERSION>`, keep source branch.
- **Phase 5**: run `git merge-tree` dry-run and divergence counts in parallel. Classify: `0` conflicts → mandatory Phase 5.5; `>0` with ≤3 source commits & ≤1 conflicted file → Phase 6 `rebase`; all other `>0` → Phase 6 `merge`.
- **Phase 5.5** (mandatory when `merge-tree=0`): check platform mergeability, first-matching-row wins:
  1. Mergeable **and** no Phase 3.5 ff trap → Phase 9.
  2. Unmergeable (`conflict`/`UNMERGEABLE`) → Phase 6 `rebase`.
  3. Mergeable **but** Phase 3.5 flagged ff + non-fast-forward → switch to `references/ff-cherry-pick.md` (Phase 9 would return 406).
  4. Stuck at `checking` → run unstall procedure in [`references/phase-details.md`](references/phase-details.md) (never classify as unmergeable).

## Phase 6 & 7: Conflict Resolution & Extra-File Cleanup

- **Phase 6** (serial across repos): delegate to `git-conflict-resolve` (`source=<RELEASE_BRANCH>`, `target=<MAIN_BRANCH>`, `version=<VERSION>`, `mode=merge|rebase`). On abort/unresolvable conflict, **stop** and keep worktree as-is. After user confirms the global review checklist:
  - *Merge mode*: push `merge-release/<VERSION>`, close stalled MR, open new MR from `merge-release/<VERSION>`.
  - *Rebase mode*: confirm with user before `--force-with-lease` onto `<RELEASE_BRANCH>`. If rejected by branch protection → push `rebase-release/<VERSION>`, close original MR, open new MR (note hash divergence for `references/cross-release-sync.md`). If rebase skipped commits, run the skip diff audit ([`references/phase-details.md`](references/phase-details.md)).
- **Phase 7** (merge mode only): run `comm -23` ([`references/phase-details.md`](references/phase-details.md)) to remove stray files absent from **both** release and target (e.g. `.claude/`, temp logs), amend, force-push with lease, and verify count = 0.

## Phase 8–10: Final Gate, Merge & Report

- **Phase 8 (Unconditional)**: run pair-first marker scan on merge diff scope (`$BASE..HEAD`, [`references/phase-details.md`](references/phase-details.md)). When Phase 6 ran, also perform conflicted-file diff review and confirm rebase skip equivalence. Any failure **forbids Phase 9** — return to Phase 6 and re-run Phase 8.
- **Phase 9**: after user confirmation, verify CI merge status, merge keeping source branch (respect `merge_method` flags), fetch and confirm `<MAIN_BRANCH>` log includes the merge. If `git-branch-protect` is available, check release-branch freeze status; ask user before running `freeze` (never `rollback`); record status in Phase 10.
- **Phase 10**: write `$(git rev-parse --show-toplevel)/release-<VERSION>-report.md` (tag summary, MR/PR summary, conflict details citing `git-conflict-resolve`'s checklist, manual follow-ups, cross-release sync).
