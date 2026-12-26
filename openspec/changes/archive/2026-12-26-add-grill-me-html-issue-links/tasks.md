## 1. OpenSpec change

- [x] 1.1 Add `.openspec.yaml`, `proposal.md`, `specs/grill-me-html/spec.md`, `tasks.md`

## 2. Skill contract & assets

- [x] 2.1 Update `skills/grill-me-html/SKILL.md` Page Contract with concise hyperlink rule and pointer to `reference.md`
- [x] 2.2 Add `External reference hyperlinks` section to `reference.md` applying to all page modes, linked from `SKILL.md` Page Contract
- [x] 2.3 Add anchor CSS and link convention example to `assets/round-shell.html`

## 3. Validator & tests

- [x] 3.1 Extend `validate-html-page.mjs` with anchor `href` and bare issue-key checks
- [x] 3.2 Add `scripts/grill-me-html-links.test.mjs`, extend `grill-me-html-contract.test.mjs` assertions, and add eval case in `evals/evals.json`

## 4. Verification & archive

- [x] 4.1 Run focused tests, `npm run lint:skill-description`, deid staged lint, and `node scripts/gen-skill-docs.mjs` diff check
- [x] 4.2 Run `openspec validate add-grill-me-html-issue-links --strict` and archive the change
