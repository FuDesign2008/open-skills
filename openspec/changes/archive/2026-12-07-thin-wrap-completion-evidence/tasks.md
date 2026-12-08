## 1. Thin-wrap skill

- [x] 1.1 Rewrite `skills/completion-evidence-discipline/SKILL.md`: `dependencies: [verification-before-completion]`, prerequisite abort, Companion/Wired, delegate + overrides, bump version
- [x] 1.2 Add `skills/completion-evidence-discipline/reference.md` with Missing Notice install table (npx + `--with-superpowers`)
- [x] 1.3 Regenerate `docs/generated/skills-index.md`; pass `npm run lint:skill-description`

## 2. Companion docs + hygiene

- [x] 2.1 Update `docs/COMPANION_SKILLS.md`: completion-evidence → Wired; Strong Prefer-only remains `feature-branch-closeout`
- [x] 2.2 Update `AGENTS.md` Skill 清单 dependency column for `completion-evidence-discipline` to note the companion hard dependency

## 3. Validation

- [x] 3.1 `openspec validate thin-wrap-completion-evidence --strict`
- [x] 3.2 Smoke note: abort copy in `reference.md` names `verification-before-completion` + `--with-superpowers`; companion on Superpowers allowlist (`docs/COMPANION_SKILLS.md` / `scripts/install-skills.mjs`); companion directory present under `~/.claude/skills/verification-before-completion` this session. Dual-flag clean-dir install remains manual (Wave1 4.2; not CI).
- [x] 3.3 Grep hosts still depend on `completion-evidence-discipline` (not renamed to companion id)
