## 1. Thin-wrap skill

- [x] 1.1 Rewrite `skills/feature-branch-closeout/SKILL.md`: add `finishing-a-development-branch` to dependencies, prerequisite abort, Companion/Wired, delegate + overrides, bump version
- [x] 1.2 Add `skills/feature-branch-closeout/reference.md` with Missing Notice install table
- [x] 1.3 Regenerate `docs/generated/skills-index.md`; pass `npm run lint:skill-description`

## 2. Companion docs + hygiene

- [x] 2.1 Update `docs/COMPANION_SKILLS.md`: closeout → Wired; Strong Prefer-only empty; archive links include completion-evidence + this change; refresh 核验日期
- [x] 2.2 Update `AGENTS.md` Skill 清单 dependency column for `feature-branch-closeout`

## 3. Validation

- [x] 3.1 `openspec validate thin-wrap-feature-branch-closeout --strict`
- [x] 3.2 Smoke: abort copy names companion; allowlist has skill; companion present under `~/.claude/skills/finishing-a-development-branch`; Wave1 4.2 dual-flag still manual/not CI
- [x] 3.3 Grep hosts still depend on `feature-branch-closeout` (not companion id)
