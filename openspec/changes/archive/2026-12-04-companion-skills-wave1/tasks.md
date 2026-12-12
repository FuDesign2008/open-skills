## 1. Documentation (Wave 1 — this change)

- [x] 1.1 Create `docs/COMPANION_SKILLS.md` (policy, allowlists, Prefer table, collisions, marketplace note, wave scope)
- [x] 1.2 Link from `README.md` install section and `docs/INSTALL.md`
- [x] 1.3 Add OpenSpec change `companion-skills-wave1` with `companion-skills` and `install-skills` spec deltas

## 2. Install helper (parallel agent)

- [x] 2.1 Implement `scripts/install-skills.mjs` `--with-superpowers` (14-skill allowlist, source `https://github.com/obra/superpowers.git`)
- [x] 2.2 Implement `--with-mattpocock` (27-skill allowlist, source `mattpocock/skills`)
- [x] 2.3 Document flags in `docs/COMPANION_SKILLS.md` and `docs/INSTALL.md` after implementation lands

## 3. Prefer annotations (parallel agent)

- [x] 3.1 Add Prefer frontmatter/comments per `COMPANION_SKILLS.md` on mapped in-repo skills (Strong + Complementary rows)
- [x] 3.2 Exclude `pr-code-review` from Prefer-away edits

## 4. Validation

- [x] 4.1 Run `openspec validate companion-skills-wave1 --strict`
- [x] 4.2 After 2.x lands: install smoke test with both flags on a clean agent skills dir — evidence: `docs/companion-install-smoke-4.2.md` (2026-12-10; exit 0; SP 14 + Matt 27)
