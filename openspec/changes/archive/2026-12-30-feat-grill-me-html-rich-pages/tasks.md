# Tasks

## 1. Validator profile support

- [x] 1.1 Create `scripts/grill-me-html-rich.test.mjs` with API and CLI coverage for default-static compatibility, rich round/UI pages, retained link checks, rich lightbox images, and invalid profiles; run `node --test scripts/grill-me-html-rich.test.mjs` and confirm the new rich-profile assertions fail before implementation.
- [x] 1.2 Update `skills/grill-me-html/scripts/validate-html-page.mjs` to accept `profile = "static"` and CLI `--profile static|rich`; run `node --test scripts/grill-me-html-rich.test.mjs scripts/grill-me-html-links.test.mjs` and confirm all tests pass.

## 2. Skill contract and examples

- [x] 2.1 Update `skills/grill-me-html/SKILL.md` and `reference.md` with HTML-only output, per-page static/rich selection, readable core content, chat-based answers, profile-specific images, and orthogonal validation commands; update `scripts/grill-me-html-contract.test.mjs` assertions and run `node --test scripts/grill-me-html-contract.test.mjs`.
- [x] 2.2 Update `skills/grill-me-html/evals/evals.json`, `AGENTS.md`, and `docs/COMPANION_SKILLS.md` to remove static-only expectations while preserving plain-`grilling` routing; run `node scripts/gen-skill-docs.mjs`, `npm run lint:skill-description`, and the contract test to confirm generated metadata and docs are consistent.

## 3. Integrated verification

- [x] 3.1 Grep old requirement names and static-only wording across affected skills, specs, docs, scripts, and evals; inspect matches and confirm no unintended static-only contract remains.
- [x] 3.2 Run `node --test scripts/grill-me-html-contract.test.mjs scripts/grill-me-html-links.test.mjs scripts/grill-me-html-rich.test.mjs scripts/html-page-discipline.test.mjs scripts/html-explain-contract.test.mjs scripts/skill-invocation-governance.test.mjs` with Node 22 and confirm zero failures.
- [x] 3.3 Run `openspec validate feat-grill-me-html-rich-pages --strict` and `openspec validate --strict --all`; confirm the change and repository specs validate, or document any unrelated pre-existing failure with baseline evidence.

## Workflow follow-up

- Apply and verify the change, then archive it and verify the archived result.
- Review the final diff, commit only scoped files, push the feature branch, and open the MR.
