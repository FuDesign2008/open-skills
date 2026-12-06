# Tasks

## 1. Skill and repo wiring

- [x] 1.1 Add `skills/fast-download/SKILL.md` (`user-invocable: true`, English body, single-line description with Chinese triggers and Do NOT use boundaries)
- [x] 1.2 Add `skills/fast-download/reference.md` with decision tree, aria2 templates, install table, pitfalls
- [x] 1.3 Add `skills/fast-download/evals/evals.json` for trigger and boundary cases
- [x] 1.4 Add `fast-download` row to the skill table in `AGENTS.md`
- [x] 1.5 Regenerate `docs/generated/skills-index.md`
- [x] 1.6 Run `npm run lint:skill-description` and de-id lint on new skill paths; fix until clean for new content

## 2. OpenSpec change artifacts

- [x] 2.1 Write `openspec/changes/add-fast-download-skill/proposal.md`
- [x] 2.2 Write delta `openspec/changes/add-fast-download-skill/specs/fast-download/spec.md`
- [x] 2.3 Write `openspec/changes/add-fast-download-skill/design.md`
- [x] 2.4 Write `openspec/changes/add-fast-download-skill/tasks.md`

## 3. Validate, main spec, archive

- [x] 3.1 Run `openspec validate add-fast-download-skill --strict` and fix until pass
- [x] 3.2 Ensure main `openspec/specs/fast-download/spec.md` lands via archive (Purpose + Requirements)
- [x] 3.3 Run `openspec archive add-fast-download-skill --yes` (or supported equivalent) after implementation checks
- [x] 3.4 Spot-check `openspec validate fast-download --type spec --strict` for the new capability
