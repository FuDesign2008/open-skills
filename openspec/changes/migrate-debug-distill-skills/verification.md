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

## Scope Notes

Phase A stops before OpenSpec archive, git push, PR creation, merge, or global Skill replacement. Both new skill directories were checked to contain zero occurrences of `learn-from-claude`, `task-router`, `coding-workflow`, `AskUserQuestion`, and internal denylist terms.
