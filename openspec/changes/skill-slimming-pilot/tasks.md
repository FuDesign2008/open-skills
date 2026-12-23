# Tasks: Skill Slimming Pilot (PR 1)

- [x] Create isolated Git worktree (`feat/skill-slimming-pilot`)
- [x] Slim `skills/git-conflict-resolve/SKILL.md` to ≤150 lines, relocate branch details to `reference.md`, and extract `scripts/check-conflict-markers.mjs`
- [x] Slim `skills/solve-workflow/SKILL.md` to ≤180 lines, extract conditional branches to `BRANCHES.md`, and remove runtime `Prerequisite Skill Check` boilerplate
- [x] Add frontmatter `dependencies:` transitive resolution and verification to `scripts/install-skills.mjs`
- [x] Add `disable-model-invocation` parsing and display column to `scripts/gen-skill-docs.mjs`
- [x] Regenerate `docs/generated/skills-index.md` and run full verification (`npm test`, lints, historical evolution walkthrough)
