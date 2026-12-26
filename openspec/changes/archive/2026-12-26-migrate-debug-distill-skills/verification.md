# Phase A Verification Evidence

Node version: `.nvmrc` = 22; runtime `v22.24.0`.

## Skill-Creator Evaluations

- `debug-workflow`: six with-skill vs six without-skill answers, fixed pre-written assertions. With-skill: 15/15 (100%). Without-skill: 9/15 (60%). Without-skill gaps: static-proof allowance, bounded 2/3 failure recovery, and returning failed verification to locating.
- `distill-session`: six with-skill vs six without-skill answers produced through the same `claude -p` default model, `--max-turns 2`, `--tools ""`. With-skill: 18/18 (100%). Without-skill: 17/18 (94.4%). All with-skill assertions passed; no failure-driven revision was required after that run.
- Baseline research before drafting was recorded from independent fresh-context subagents. No claim of weak-model uplift is made from these compliance comparisons alone.

## Repository Commands

- Baseline HEAD `npm test` (exported to a clean temp tree): 136/136 pass, exit 0.
- Current worktree `npm test`: 136/136 pass, exit 0.
- `npm run lint:skill-description`: 0 errors, 21 pre-existing soft-target warnings; 78 skills checked (budget 21,922 chars). Exit 0.
- `node --test scripts/skill-invocation-governance.test.mjs`: 6/6 pass, exit 0; eval validation includes both new skills.
- `npm run lint:deid`: pass across 198 files, no denylist matches. Exit 0.
- `node scripts/gen-skill-docs.mjs`: wrote 78 skills; rerun hash unchanged (`index-stable: yes`).
- `openspec validate migrate-debug-distill-skills`: valid, exit 0.

## Post-Review Round 1 Follow-up

- Fixed a review-found contradiction: `debug-workflow` Phase 3 now requires the discriminating check to confirm a MEDIUM mechanism before production editing; MEDIUM alone no longer permits a production edit.
- Removed the duplicate `Gate Traceability` summary table from `debug-workflow/reference.md` (also eliminating its ambiguous counter wording).
- Aligned `distill-session` Attribution output and rule-card fields with `Scope` and `capability-vs-prompt gap`.
- `openspec validate --strict --all`: exit 1 due to pre-existing warnings in unrelated specs/changes. Both new main specs appear as `✓ spec/debug-workflow` and `✓ spec/distill-session`; targeted commands `openspec validate debug-workflow --type spec --strict` and `openspec validate distill-session --type spec --strict` both exit 0.

## Scope Notes

Phase A implementation and OpenSpec artifacts were verified before archive. Later review and delivery steps are recorded in the pull request. Both new skill directories were checked to contain zero occurrences of `learn-from-claude`, `task-router`, `coding-workflow`, `AskUserQuestion`, and internal denylist terms.
