# Git Release Finish — Phase Details & Command Recipes

Detailed commands, triage scripts, report templates, recovery recipes, and optional pre-commit hook referenced by `SKILL.md`.

## Phase 0 & Phase 8: Residual Marker Scan (Pair-First Verdict)

**Authoritative regex** (shared with `git-conflict-resolve`):
```
^<{7,} |^={7,}$|^>{7,} |^\|{7,} 
```
**Pair-first verdict**: a file counts as true residue only when it contains an opening/closing marker (`^<{7,} ` / `^>{7,} ` / `^\|{7,} `). Pure `^={7,}$` lines alone (license underlines, Markdown rules) are false positives.

**Preferred deterministic check (L4a worktree / Phase 8 diff scope)** — reuse `git-conflict-resolve/scripts/check-conflict-markers.mjs`:
```bash
# Phase 0 (all tracked files)
node "<SKILLS_DIR>/git-conflict-resolve/scripts/check-conflict-markers.mjs" --tracked

# Phase 8 (merge-scope files only)
BASE=$(git merge-base origin/<MAIN_BRANCH> HEAD)
git diff --name-only -z "$BASE..HEAD" | xargs -0 -r node "<SKILLS_DIR>/git-conflict-resolve/scripts/check-conflict-markers.mjs" --files
```

**Fallback shell commands (if the script is unavailable)**:
```bash
# L4a worktree triage
git grep -lE '^<{7,} |^={7,}$|^>{7,} |^\|{7,} ' 2>/dev/null | while read -r f; do
  if git grep -qE '^<{7,} |^>{7,} |^\|{7,} ' -- "$f" 2>/dev/null; then
    echo "TRUE RESIDUE: $f"
  else
    echo "false positive (pure '=' lines only): $f"
  fi
done

# L4b historical merge-commit pickaxe (always run in Phase 0)
git log --all --merges --since="30 days ago" \
  -S'^<<<<<<< ' --pickaxe-regex \
  --format="COMMIT: %h %s" --name-only 2>/dev/null

# Phase 8 diff-scope scan
BASE=$(git merge-base origin/<MAIN_BRANCH> HEAD)
git diff --name-only "$BASE..HEAD" | while read -r f; do
  if git grep -qE '^<{7,} |^>{7,} |^\|{7,} ' -- "$f" 2>/dev/null; then
    git grep -nE '^<{7,} |^={7,}$|^>{7,} |^\|{7,} ' -- "$f" 2>/dev/null
    echo "Residue in $f; merge forbidden"; exit 1
  elif git grep -qE '^={7,}$' -- "$f" 2>/dev/null; then
    echo "pure '=' lines in $f — pair-first false positive, not residue"
  fi
done
```

## Phase 1 & Phase 2: Tag Discovery & Remote-First Tagging

```bash
# Phase 1: check recent and product-prefixed tags (follow most recent convention)
git tag --sort=-version:refname | head -30

# Phase 2.0: remote-first pre-checks
git fetch origin <RELEASE_BRANCH>
REMOTE_SHA=$(git rev-parse origin/<RELEASE_BRANCH>)
BEHIND=$(git rev-list --count HEAD..origin/<RELEASE_BRANCH> 2>/dev/null || echo 0)
[ "$BEHIND" -gt 0 ] && echo "Local is $BEHIND behind remote; anchoring tag to $REMOTE_SHA"
git ls-remote --tags origin | grep -q "refs/tags/<TAG_NAME>$" \
  && { echo "Tag <TAG_NAME> already exists on remote; aborting"; exit 1; }

# Phase 2.1: prefer platform API create-tag (tag_name=<TAG_NAME>, ref=$REMOTE_SHA, message="Release <VERSION>");
# otherwise local anchored to $REMOTE_SHA:
git tag <TAG_NAME> "$REMOTE_SHA" && git push origin <TAG_NAME>

# Phase 2.2: verify (dereference annotated tags with ^{})
TAG_SHA=$(git ls-remote origin "refs/tags/<TAG_NAME>^{}" | awk '{print $1}')
[ -z "$TAG_SHA" ] && TAG_SHA=$(git ls-remote origin "refs/tags/<TAG_NAME>" | awk '{print $1}')
echo "tag=$TAG_SHA expected=$REMOTE_SHA"
```

## Phase 3 & Phase 3.5: Main Branch Evidence & Environment Fingerprint

```bash
# Phase 3: 4-layer evidence (1. merge history, 2. live remote HEAD, 3. sync-release/* & merged MR target, 4. user)
git log --oneline --merges -20 | grep -E "into '(master|main|develop)'"
git ls-remote --symref origin HEAD
git branch -a | grep 'sync-release/'

# Stale remote HEAD check
echo "HEAD ahead of main: $(git rev-list --count origin/main..origin/<HEAD_BRANCH> 2>/dev/null)"
echo "main ahead of HEAD: $(git rev-list --count origin/<HEAD_BRANCH>..origin/main 2>/dev/null)"

# Phase 3.5: descendant check (ff-mode decision)
git merge-base --is-ancestor origin/<TARGET_BRANCH> origin/<RELEASE_BRANCH> \
  && echo "Descendant: yes (ff possible)" \
  || echo "Descendant: no (non-fast-forward; ff-mode repos must use cherry-pick)"
```

**GitHub equivalent ff trap**: when `allow_merge_commit=false && allow_squash_merge=false && allow_rebase_merge=true` (rebase-only), PR merge rewrites commits and changes hashes — treat the same as ff-mode; cross-release sync follows the rebase/hash-changed path in `references/cross-release-sync.md`.

## Phase 5 & Phase 5.5: Conflict Dry-Run & Unstalling `checking`

```bash
BASE=$(git merge-base origin/<RELEASE_BRANCH> origin/<MAIN_BRANCH>)
git merge-tree "$BASE" origin/<RELEASE_BRANCH> origin/<MAIN_BRANCH> 2>&1 | grep -c "^changed in both"
echo "release ahead: $(git rev-list --count origin/<MAIN_BRANCH>..origin/<RELEASE_BRANCH>)"
echo "main ahead:    $(git rev-list --count origin/<RELEASE_BRANCH>..origin/<MAIN_BRANCH>)"
```

**Unstalling stuck `checking` status** (common in multi-repo runs when `merge_status` stays `checking` for 6 consecutive 4s polls while `has_conflicts=false` and `state=opened`):
1. Call the platform mergeability-recompute endpoint (GitLab: `GET /projects/:id/merge_requests/:iid/merge_ref`).
2. Wait ~3s and re-check `merge_status`.
3. If `can_be_merged` → proceed; if still `checking` after several recompute rounds → surface as platform anomaly (never classify as unmergeable).

## Phase 6 & Phase 7: Post-Resolution Push, Skip Audit & Extra-File Cleanup

```bash
# Merge mode: push merge branch, close stalled MR, open new MR (merge-release/<VERSION> -> <MAIN_BRANCH>)
git push origin merge-release/<VERSION>

# Rebase mode (confirm with user before force-pushing shared branch):
git push origin rebase-release/<VERSION>:<RELEASE_BRANCH> --force-with-lease

# Protected-branch fallback (when force-push rejected):
git push origin rebase-release/<VERSION>
# Close original MR, open new MR (rebase-release/<VERSION> -> <MAIN_BRANCH>)

# Rebase skip audit (when rebase printed "skipped previously applied commit <SHA>"):
git show <SKIPPED_SHA> --stat --oneline
git log origin/<MAIN_BRANCH> --oneline --grep="<keyword>" | head -5
diff <(git show <SKIPPED_SHA> --format=) <(git show <TARGET_SHA> --format=)
# Identical -> safe skip; different -> manual cherry-pick <SKIPPED_SHA>

# Phase 7: Extra-file cleanup (merge mode only — files absent from BOTH release and target)
comm -23 \
  <(git ls-tree -r HEAD --name-only | sort) \
  <(sort <(git ls-tree -r origin/<RELEASE_BRANCH> --name-only) <(git ls-tree -r origin/<TARGET_BRANCH> --name-only) | uniq)
git rm --cached -rf <EXTRA_PATH_1> <EXTRA_PATH_2>
git commit --amend --no-edit --no-verify
git push origin merge-release/<VERSION> --force-with-lease
```

## Phase 8–10: Conditional Review, Merge Verify & Report Format

**Phase 8.2 conditional checks (when Phase 6 ran)**:
- Conflict-file diff review: `git diff origin/<MAIN_BRANCH>..HEAD -- <conflict_file>` — verify both sides' imports/functions retained, no duplicate definitions, no commented-out blocks, no unexpected deletions.
- Rebase skip equivalence: confirm diff equivalence above.

**Phase 8 output format**:
```text
[Residual Scan Report]
- 8.1 marker scan: <N> files in merge scope, no residue
- 8.2 diff review (if run): <per-file summary>
- 8.2 rebase skip (if run): <skipped SHA equivalence>
Verdict: Pass — proceed to Phase 9
```

**Phase 9 merge & verify**:
- GitLab `merge_method=merge`: `--squash=false --remove-source-branch=false`; `merge_method=squash`: drop `--squash=false`. GitHub: `--merge` (or `--squash` if enforced); keep source branch.
- Verify: `git fetch origin <MAIN_BRANCH> && git log origin/<MAIN_BRANCH> --oneline -5`.

**Phase 10 report** (`$(git rev-parse --show-toplevel)/release-<VERSION>-report.md`):
1. Tag summary (repo / tag / SHA / remote verify)
2. MR/PR summary (repo / source → target / id + URL / merge status)
3. Conflict details (branch divergence, target-only commits, **cite `git-conflict-resolve` global review checklist directly**, cleaned extra files)
4. Manual follow-ups (residual risks, pending cherry-picks, un-frozen branch report if declined)
5. Cross-release sync (if any; see `references/cross-release-sync.md`)

## Non-Obvious Recovery Recipes

| Issue | Recovery |
|---|---|
| Tag landed on wrong commit | `git push origin --delete <TAG> && git tag -d <TAG>`, redo Phase 2 anchored to `$REMOTE_SHA` |
| Platform `api` reports `Accepts 1 arg(s), received 2` | Quote each field: `-f "key=value"` (or `--raw-field "key=value"`) |
| Cherry-pick empty (`previous cherry-pick is now empty`) | `git cherry-pick --skip` (use `--allow-empty` only if audit record needed) |
| `git rm --cached` reports `pathspec not found` | Run `git add -A` to sync worktree to index, then retry `git rm --cached` |
| CLI auth expired mid-release | Re-run platform `auth login`; restart from failed phase |

## Appendix: Optional L5 Pre-Commit Hook

```bash
cat > .git/hooks/pre-commit << 'HOOK'
#!/bin/bash
git diff --cached --name-only -z | while IFS= read -r -d '' f; do
  if git grep --cached -qE '^<{7,} |^>{7,} |^\|{7,} ' -- "$f" 2>/dev/null; then
    echo "pre-commit: staged content contains conflict markers ($f); commit blocked"
    exit 1
  fi
done || exit 1
exit 0
HOOK
chmod +x .git/hooks/pre-commit
```
