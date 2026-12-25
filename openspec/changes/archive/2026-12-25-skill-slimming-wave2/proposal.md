# Change: Skill Slimming Wave 2

## Why

After the pilot slimming of `git-conflict-resolve` and `solve-workflow` (PR #389) and trimming remaining model-invoked descriptions (`078168d`), the four next longest `SKILL.md` files in the repository remained 410–574 lines long:
- `git-release-finish` (574 lines)
- `opsx-jira-fix-workflow` (469 lines)
- `merge-discipline` (462 lines)
- `opsx-solve-workflow` (410 lines)

Loading 400–570 lines of inline bash recipes, conditional branches, and repeated boilerplate into context on every invocation wastes context window budget and dilutes unconditional gate visibility.

## What Changes

- Slim all four `SKILL.md` files to concise spines (≤180 lines each) preserving every unconditional gate, frontmatter `dependencies:` list, and cross-skill contract assertion.
- Disclose detailed command recipes, conditional branches (`ai-proxy`, Figma pixel fidelity, `leader` role dispatch, queue-child mode, recovery notes, audit templates), and optional hooks into companion `references/phase-details.md` or `BRANCHES.md` files loaded only when hit.
- Reuse `git-conflict-resolve/scripts/check-conflict-markers.mjs` from `git-release-finish` instead of duplicating inline marker-scan loops.
- Add `evals/evals.json` suites (6 cases each) for `git-release-finish`, `opsx-solve-workflow`, and `opsx-jira-fix-workflow` (preserving existing `merge-discipline/evals/evals.json`).
- Add `scripts/skill-slimming-wave2.test.mjs` to enforce line budgets, disclosed references, platform-agnostic phrasing, and eval validity.

## Impact

- Affected skills: `git-release-finish`, `opsx-solve-workflow`, `merge-discipline`, `opsx-jira-fix-workflow`.
- Affected tests/docs: `scripts/skill-slimming-wave2.test.mjs`, `docs/generated/skills-index.md`.
- Zero behavioral regressions across all existing contract tests (`merge-discipline-reorder-auto-contract`, `jira-status-lifecycle`, `screenshot-inspection-contract`, `competitive-research-contract`, etc.).
