## 1. OpenSpec change

- [x] 1.1 Add `.openspec.yaml`, `proposal.md`, `design.md`, `specs/grill-me-html/spec.md`
- [x] 1.2 Keep tasks checklist aligned with implementation steps

## 2. Skill package

- [x] 2.1 Add `skills/grill-me-html/SKILL.md` (English body, single-line description ≤1024, Chinese triggers, four hard dependencies)
- [x] 2.2 Add `skills/grill-me-html/reference.md` (install table, round outline, UI-issue outline, public-placeholder worked example)
- [x] 2.3 Add `skills/grill-me-html/assets/round-shell.html` (static shell with OS light/dark tokens, no script)
- [x] 2.4 Add `skills/grill-me-html/evals/evals.json` (positive full/on-demand/UI cases + negative route cases)

## 3. Contract and docs

- [x] 3.1 Add `scripts/grill-me-html-contract.test.mjs`
- [x] 3.2 Add `AGENTS.md` table row and `docs/COMPANION_SKILLS.md` Wired row

## 4. Verification

- [x] 4.1 Run `node scripts/gen-skill-docs.mjs`
- [x] 4.2 Run `npm run lint:skill-description` and `npm run lint:deid`
- [x] 4.3 Run `node --test scripts/grill-me-html-contract.test.mjs`
- [x] 4.4 Run `openspec validate add-grill-me-html-skill --strict` and archive the change
