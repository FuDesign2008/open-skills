---
name: git-conflict-resolve
version: "2.0.0"
user-invocable: true
description: "Semantics-driven Git merge/rebase conflict resolution with cross-round aggregation, build-artifact short-circuiting, tiered confidence decisions, and marker-free verification. Triggers — 「解冲突」「解决 merge 冲突」「解决 rebase 冲突」 / git-conflict-resolve, resolve merge/rebase conflict."
---

# Git Conflict Resolution

Semantics-driven conflict resolution that preserves both sides' real intent instead of blind `-X ours` / `-X theirs`. Pairs with `git-release-finish` stage 6 or runs standalone.

**Inputs**: `source` (branch merging in, e.g. `release/8.2.60`), `target` (e.g. `main`), `version`, `mode` (`merge` default | `rebase`).

**Disclosed references** (load only when hit):
- Build-artifact rules, `diff3` trap, confidence rule library, confirmation templates, error recovery: [`reference.md`](reference.md)
- Pair-first conflict-marker scanner: `node scripts/check-conflict-markers.mjs` (relative to this skill directory)

## Y.0 — Initialize

1. Confirm `mode` (`merge` or `rebase`).
2. Initialize a persistent **cumulative conflict file list** (`Set`, union-only across all rounds, recording the first round each file appeared).
3. Start the operation without `-X` auto-strategies:
   - **merge**: `git checkout origin/<TARGET> -b merge-release/<VERSION> && git merge origin/<SOURCE> --no-commit --no-edit`
   - **rebase**: `git checkout origin/<SOURCE> -b rebase-release/<VERSION> && git rebase origin/<TARGET>` (if pushing later to a protected branch, push to the new branch and open a new MR rather than force-pushing).

## Y.1 — Conflict Inventory (Cross-Round Union)

Run `git diff --name-only --diff-filter=U` and union the output into the cumulative list (re-run after every `git rebase --continue` that stops on a new conflict).

- **Empty list in merge mode** → skip Y.2–Y.4, go to Y.5 (focus on version fields and build artifacts).
- **Empty list in rebase mode** → run `git rebase --continue`; if another conflict appears return to Y.1, else go to Y.5.
- **Non-empty list** → proceed to Y.1.5.

## Y.1.5 — Build-Artifact Short-Circuit

Classify each new conflicted file against [`reference.md`](reference.md) §1 before reading file contents.

- **Artifact match** → resolve directly by taking the release side (content / whole-dir / rename+hash rules in `reference.md` §1) without reading three-way contents, then run Y.4.5.
- **Ambiguous or source/config** → proceed to Y.1.6.

## Y.1.6 — Mechanical Triage Fast Path

Before full semantic analysis, check whether mechanical evidence settles a hunk (details and `diff3` 4-part parsing trap in [`reference.md`](reference.md) §2):
1. **Subset diff**: prove `theirs ⊆ ours` (`0` lines added by theirs) → 🟢 High confidence, take ours.
2. **Symbol existence** (source): confirm theirs' symbols and required parameters exist in ours; alternative implementations route to Y.3 as design divergence.
3. **Heading-key union merge** (specs/docs): keep ours and append only missing headings from theirs.

Unsettled hunks continue to Y.2.

## Y.2 — Semantic Analysis (Read-Only)

For each remaining file, inspect the actual three-way state (`git show :1:<FILE>`, `:2:<FILE>`, `:3:<FILE>`) and both deltas from `git merge-base origin/<SOURCE> origin/<TARGET>`. State main's intent, release's intent, and their relationship (`mutually exclusive` | `complementary` | `one-sided`).

## Y.3 — Tiered Rule Derivation

Identify structural type (`UU`, rename, `AA`, `DU`/`UD`) and assign confidence per [`reference.md`](reference.md) §3:
- 🟢 **High** (unambiguous authority, zero logic loss) → resolve automatically in Y.4.
- 🟡 **Medium** (mostly clear with local ambiguity or hotfix overlap) → present recommendation and wait for user A/B/C.
- 🔴 **Low** (substantive changes on both sides or unclassified) → present three-way hunks and wait for user decision.

## Y.4 — Resolve & Instant Verify (Y.4.5)

Execute resolution per tier (prompt templates in [`reference.md`](reference.md) §4). Immediately after resolving **each** file, run the pair-first marker check:

```bash
node <SKILL_DIR>/scripts/check-conflict-markers.mjs --files "<FILE>"
```

Non-zero exit means residual markers remain: restore conflict state (`git checkout MERGE_HEAD -- "<FILE>"`) and re-enter Y.2. In rebase mode, once the current round is clean, run `git rebase --continue` and loop back to Y.1 if another conflict appears.

## Y.5 — Logic Verification (Full Cumulative List)

Verify **every** file in the cumulative list (including High-confidence files):
1. Compare resolved file against `origin/<SOURCE>` and `origin/<TARGET>` to confirm release intent is preserved and necessary main changes (e.g. hotfixes) were not dropped.
2. Run batch marker scan across the cumulative list: `node <SKILL_DIR>/scripts/check-conflict-markers.mjs --files <all cumulative files>`.
3. Mark each file `✅` (consistent), `⚠️` (possible dropped change / version mismatch / reverted refactor), or `❌` (residual markers, duplicated symbol, syntax break). Reprocess all `⚠️` and `❌` files before Y.6.

## Y.6 — Review Checklist & Commit Gate

1. Present the cumulative review table per [`reference.md`](reference.md) §4 and wait for explicit user `"continue"`.
2. **merge mode**: stage changes (`git add -A`), run the L2 pre-commit marker gate:
   ```bash
   node <SKILL_DIR>/scripts/check-conflict-markers.mjs --staged
   ```
   Abort and return to Y.4 on non-zero exit. When clean, commit (`git commit -m "Merge release/<VERSION> into <TARGET>"`; use `--no-verify` only if non-blocking formatting hooks fail, never to bypass type/test failures).
3. **rebase mode**: finish any remaining `git rebase --continue` and hand back to the caller (`git-release-finish` stage 6) for pushing.
