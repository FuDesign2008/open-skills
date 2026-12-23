# git-conflict-resolve Reference

Disclosed branch references for [`SKILL.md`](SKILL.md). Load only the section your current conflict hits.

## 1. Build-Artifact Identification & Short-Circuit (Y.1.5)

Build artifacts are machine-generated derivatives whose authority is always the release branch. Match **any one** rule below to short-circuit without reading three-way content:

- **Directory prefixes**: `dist/`, `build/`, `out/`, `output/`, `assets/`, `static/` (build output), `resources/<bundle>/`, `release/`, `artifacts/`, `.next/`, `.nuxt/`, `target/`, plus any project-specific artifact paths.
- **File signatures**: hash chunks `[0-9a-f]{8,}\.(js|css|mjs|map)$`, minified `.min.js` / `.min.css`, `*.map`, binary assets (`.wasm`, fonts, images).
- **Default to caution**: if a file is ambiguous, route it through Y.2 semantic analysis rather than short-circuiting.

Resolution by conflict type:
- **Content (UU) / Add-Add**: `git checkout --theirs <FILE> && git add <FILE>`
- **Whole-directory artifact**: `git rm -rfq <DIR> && git checkout origin/<SOURCE> -- <DIR> && git add <DIR>`
- **Rename + hash chunk** (never read full file):
  1. Get `OLD_FILE` / `NEW_FILE` from `git diff --name-status --diff-filter=U` (fallback only if metadata is missing: grep `^<<<<<<<` / `^>>>>>>>` marker lines from `git show :2:<FILE>` and `:3:<FILE>`).
  2. Delete the old chunk (`git rm -f "$OLD_FILE" 2>/dev/null`) so duplicate hashes do not remain, then take the new chunk (`git checkout origin/<SOURCE> -- "$NEW_FILE" && git add "$NEW_FILE"`).

## 2. Mechanical Triage & `diff3` Trap (Y.1.6)

- **Subset diff**: `diff <(ours_block) <(theirs_block) | grep -c '^>'` — `0` proves `theirs ⊆ ours` (🟢 High confidence, take ours); `>0` escalates.
- **Symbol-existence (source files)**: confirm theirs' top-level symbols exist in ours with compatible parameter signatures; if base/ours/theirs show two alternative designs for the same feature, treat as design divergence and route through Y.3 confidence tiers.
- **Heading-key union merge (specs/docs)**: keep all of ours and append theirs' blocks whose headings are absent from ours; merge same-heading entries once.
- **`diff3` parsing trap**: check for `^\|{7,}` (or `git config merge.conflictStyle`) before parsing conflict blocks. In `diff3`, a block has four sections (`<<<<<<<` ours, `|||||||` base, `=======` separator, `>>>>>>>` theirs); a 3-part parser mistakes `base` for `ours` and falsely declares a superset.

## 3. Structural Types & Confidence Rule Library (Y.3)

Inspect `git status --porcelain` and `git diff --name-status --diff-filter=U` to classify structural type (`UU` content, `UU` with differing filenames = rename, `AA` add/add, `DU`/`UD` delete/modify).

| Tier | Structural Type & Scenario | Rule |
|---|---|---|
| 🟢 High | `UU`: release updated `version`/`testVersion` | Take release |
| 🟢 High | `UU`: release deleted or refactored a block, main unchanged vs BASE | Take release |
| 🟢 High | `UU` / `AA`: build artifact (fallback if Y.1.5 missed) | Take release |
| 🟢 High | Rename + hash chunk (`[0-9a-f]{8,}\.(js\|css\|map)$`) | Delete old hash + take new from release |
| 🟡 Medium | `UU`: release deleted/refactored, main has an independent hotfix | Recommend + ask user A/B/C |
| 🟡 Medium | `UU`: both sides edited imports or disjoint config fields | Merge / list fields + ask user |
| 🟡 Medium | Rename + source code (non-artifact) | Ask user to confirm rename intent |
| 🔴 Low | `UU`: substantive business-logic changes on both sides | Three-way view + user decides |
| 🔴 Low | `AA` (non-artifact) or `DU`/`UD` or unclassified | Three-way view + user decides |

## 4. User Confirmation & Review Templates (Y.4 / Y.6)

**Medium confidence prompt (Y.4)**: state `<FILE>`, main-side change, release-side change, AI recommendation, and offer `A = Accept recommendation / B = Keep main / C = Manual edit`.

**Low confidence prompt (Y.4)**: show `BASE`, `main (ours)`, and `release (theirs)` hunks with line ranges, state why neither side is authoritative, and offer `A = Release / B = Main / C = Manual merge`.

**Global review checklist (Y.6)**: render one table covering every file in the cumulative list (`File | First Round | Resolution | Confidence | Logic Verification | Needs Extra Review`), highlight any `⚠️`/`❌` or 🔴 Low files below the table, and wait for user `"continue"` before committing.

## 5. Error Handling

| Symptom | Recovery |
|---|---|
| `git show :1:/:2:/:3:` empty | Check `git status` (auto-resolved or newly added file without that stage) |
| `git merge-base` fails | Inspect `git log --oneline --graph -10` and specify base commit manually |
| `git rebase --continue` hits a new conflict | Return to Y.1, union into cumulative list, continue |
| `git checkout --theirs/--ours` pathspec error | Stage index state (`git add -A`) or use `git checkout origin/<SOURCE> -- <FILE>` |
| Logic verification `❌` with no clear fix | Pause, show three-way view, let user decide |
