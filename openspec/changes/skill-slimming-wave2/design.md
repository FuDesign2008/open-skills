# Design: Skill Slimming Wave 2

## Architecture & Disclosure Pattern

Each Wave 2 skill follows the pilot progressive-disclosure template established in PR #389:
1. **`SKILL.md` (≤180 lines)**: single-pass execution spine containing frontmatter (`name`, `version`, `user-invocable`, `disable-model-invocation` where applicable, trimmed `description`, intact `dependencies:`), unconditional gates, strict stage ordering, and explicit pointers to companion reference files.
2. **Companion reference (`references/phase-details.md` or `BRANCHES.md`)**: holds conditional branches, shell command recipes, non-obvious recovery notes, and extended tables loaded only when triggered.
3. **Evals (`evals/evals.json`)**: at least 5 de-identified cases covering positive, edge, and negative trigger scenarios per `AGENTS.md` Iron Rule 4.

## Contract Preservation

- `merge-discipline`: retains `A→B→R→C→D`, `coverage-gate` enum (`unset ≡ ask`, not `auto`), `T_trace`/`T_tracking`/`T_pr`/`T_local` fail-closed tip check, Part R `tip=<sha>` 留痕 templates, and `coverage-gate: auto` four-cell invariants verbatim in `SKILL.md`.
- `opsx-solve-workflow` & `opsx-jira-fix-workflow`: retain all frontmatter `dependencies:`, `A→B→R→C→D` pointer, `completion-evidence-discipline` opened-UI screenshot inspection pointer, and `jira-status-lifecycle` assignee-before-decision ordering.
- `git-release-finish`: retains unconditional Phases 0, 1.5, 3.5, 8, Multi-Repo Discipline M.1–M.3, and delegates worktree/diff marker scanning to `git-conflict-resolve/scripts/check-conflict-markers.mjs`.

## Verification Plan

- `node scripts/gen-skill-docs.mjs`
- `node scripts/lint-skill-description.mjs` (0 errors, 0 warnings)
- `node --test` (all existing + `skill-slimming-wave2.test.mjs`)
- `openspec validate skill-slimming-wave2 --strict`
