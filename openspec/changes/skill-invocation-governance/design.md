# Design: Skill Invocation Governance & Router

## Key Decisions
1. **Never combine `user-invocable: false` with `disable-model-invocation: true`**: Internal sub-skills (`user-invocable: false`) must remain model-invocable so parent workflow hosts can load them via `dependencies`. Only `user-invocable: true` skills are eligible for `disable-model-invocation: true`.
2. **Router Contract Invariant**: `scripts/skill-invocation-governance.test.mjs` asserts that every skill with `disable-model-invocation: true` is listed in `skills/open-skills-router/SKILL.md`, preventing explicit-only skills from becoming undiscoverable.
3. **Graduated Description Lint**: Model-invoked skills warn above 500 chars (always-loaded prompt budget), while explicit-only skills warn above 950 chars; hard limit stays 1024 chars across all skills.
