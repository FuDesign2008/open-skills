## 1. Thin-wrap skill

- [x] 1.1 Rewrite `skills/test-first-discipline/SKILL.md`: `dependencies: [test-driven-development]`, prerequisite abort, Companion/Wired, delegate + overrides, bump version
- [x] 1.2 Add `skills/test-first-discipline/reference.md` with Missing Notice install table (npx + `--with-superpowers`)
- [x] 1.3 Regenerate `docs/generated/skills-index.md`; pass `npm run lint:skill-description`

## 2. Companion docs + hygiene

- [x] 2.1 Update `docs/COMPANION_SKILLS.md`: TDD → Wired; fix archive path to `openspec/changes/archive/2026-12-04-companion-skills-wave1/`
- [x] 2.2 Write real Purpose in `openspec/specs/companion-skills/spec.md` (remove TBD)
- [x] 2.3 Link `docs/COMPANION_SKILLS.md` from `AGENTS.md`「在哪找什么」table

## 3. Validation

- [x] 3.1 `openspec validate thin-wrap-test-first-tdd --strict`
- [x] 3.2 Smoke note: confirm abort copy references `test-driven-development`; with companion name present in allowlist / install help
- [x] 3.3 Grep hosts still depend on `test-first-discipline` (not renamed to companion id)
