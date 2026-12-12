# Tasks

## 1. Docs — Complementary boundaries

- [x] 1.1 Update `docs/COMPANION_SKILLS.md`: Complementary does not hard-depend; dual Prefer ownership for `finishing-a-development-branch` (closeout menu/merge vs delivery need-delivery/PR); orthogonality of `runtime-verification-discipline` vs Wired `completion-evidence-discipline` for `verification-before-completion`; keep Prefer tables and Soft collision Git 收尾 note aligned
- [x] 1.2 Verify Prefer table tiers unchanged in row membership (no accidental Strong/Wired edits); Soft collision still lists Git 收尾 coexistence

## 2. Skill Companion blurbs

- [x] 2.1 Sync `skills/delivery-discipline/SKILL.md` Companion blurb with ownership sentence (no companion in `dependencies`)
- [x] 2.2 Sync `skills/runtime-verification-discipline/SKILL.md` Companion blurb with orthogonality sentence (no companion in `dependencies`)
- [x] 2.3 Run `npm run lint:skill-description` and `npm run lint:deid` (or staged equivalents) if skills touched; confirm pass

## 3. Spec sync

- [x] 3.1 Keep change delta under `openspec/changes/companion-complementary-boundaries/specs/companion-skills/spec.md` aligned with docs wording
- [x] 3.2 Run `openspec validate companion-complementary-boundaries --strict` and confirm green

## 4. Lint + archive + delivery

- [x] 4.1 Run `npm run lint:prefer-companion` and confirm exit 0
- [x] 4.2 Archive change on tip into `openspec/changes/archive/`; confirm main `openspec/specs/companion-skills/spec.md` merged
- [x] 4.3 Commit, push `feat/complementary-boundary-docs`, open PR (note stack on prefer-lint #379); do not merge
