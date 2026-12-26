# Tasks

## 1. Migrate and validate debug-workflow

- [x] 1.1 Record three baseline scenario results and draft `skills/debug-workflow/SKILL.md` plus `reference.md` with zero required dependencies, platform-neutral English body, and Chinese/English routing terms.
- [x] 1.2 Create `skills/debug-workflow/evals/evals.json` with at least five cases including negative triggers and run with-skill vs baseline evaluations, refining only evidenced gaps.
- [x] 1.3 Verify description/line/deidentification rules and trace source gates to migrated sections.

## 2. Migrate and validate distill-session

- [x] 2.1 After debug-workflow verification, record baseline gaps and draft `skills/distill-session/SKILL.md` plus `reference.md` without references to task-router, coding-workflow, or learn-from-claude.
- [x] 2.2 Create `skills/distill-session/evals/evals.json` with at least five cases including a negative or boundary case and run with-skill vs baseline evaluations, refining only evidenced gaps.
- [x] 2.3 Verify description/line/deidentification rules and confirm all integration examples resolve to OS or user-supplied target skills.

## 3. Repository integration and verification

- [x] 3.1 Review the five tracked files mentioning `debug-workflow` and align factual prose inconsistencies without creating frontmatter dependencies.
- [x] 3.2 Update root `AGENTS.md` skill inventory and run `node scripts/gen-skill-docs.mjs`; do not hand-edit generated index output.
- [x] 3.3 Align Node to `.nvmrc` and run description/deid lints, targeted governance tests, OpenSpec validation, and full `npm test`; record commands, exit statuses, and any known baseline failures.
