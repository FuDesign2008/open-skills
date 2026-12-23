# Tasks: Skill Invocation Governance & Router

- [x] Batch-add `disable-model-invocation: true` to 40 explicit/specialized/low-frequency `user-invocable: true` skills
- [x] Create lightweight model-invoked `skills/open-skills-router/SKILL.md` covering all 40 explicit-only skills
- [x] Optimize `skills/grill-me-html` (`SKILL.md` slimming, `validate-html-page.mjs`, `round-shell.html` typography)
- [x] Add `skill-creator` `evals/evals.json` suites for `open-skills-router`, `git-conflict-resolve`, and `solve-workflow` (and verify `grill-me-html`)
- [x] Tighten `scripts/lint-skill-description.mjs` (500-char model-invoked soft target, dead-skill conflict check, budget summary)
- [x] Update `AGENTS.md` invocation tiers, skill list, and slimming principles
- [x] Add `scripts/skill-invocation-governance.test.mjs` and regenerate `docs/generated/skills-index.md`
- [x] Verify `node --test`, `gen-skill-docs.mjs`, `lint-skill-description.mjs`, and de-id scan
