# Skill Invocation Governance Specification

## Purpose
Control always-loaded system prompt budget across `open-skills` by separating high-frequency model-invoked skills from explicit-only (`disable-model-invocation: true`) skills while preserving discoverability via `open-skills-router`.

## ADDED Requirements

### Requirement: No Unreachable Dual-Disabled Skills
No skill SHALL declare both `user-invocable: false` and `disable-model-invocation: true` in its frontmatter.

#### Scenario: Lint rejects dual-disabled skill
- **WHEN** `node scripts/lint-skill-description.mjs` inspects all `skills/*/SKILL.md` files
- **THEN** any skill with both `user-invocable: false` and `disable-model-invocation: true` causes a non-zero exit code.

### Requirement: Router Coverage for Explicit-Only Skills
Every skill declaring `disable-model-invocation: true` MUST be indexed in `skills/open-skills-router/SKILL.md`.

#### Scenario: Automated contract verifies router coverage
- **WHEN** `node --test scripts/skill-invocation-governance.test.mjs` runs
- **THEN** every skill with `disable-model-invocation: true` appears in `skills/open-skills-router/SKILL.md` and `open-skills-router` itself remains model-invoked (`user-invocable: true`, without `disable-model-invocation: true`).
