# Tasks

## 1. Prefer lint core

- [x] 1.1 Add failing unit tests for Prefer table parse + Wired/Strong/Complementary/hard-dep rules in `scripts/lint-prefer-companion.test.mjs`; verify `node --test scripts/lint-prefer-companion.test.mjs` fails before implementation
- [x] 1.2 Implement `scripts/lint-prefer-companion.mjs` (parse `docs/COMPANION_SKILLS.md`, scan skills, enforce rules per design D1–D5); verify unit tests pass and CLI exits 0 on current tip
- [x] 1.3 Add `"lint:prefer-companion"` to `package.json`; verify `npm run lint:prefer-companion` exits 0

## 2. CI gate

- [x] 2.1 Add `.github/workflows/prefer-companion-verify.yml` path-filtered to Prefer sources; verify workflow YAML exists and runs `npm run lint:prefer-companion`

## 3. Consistency fix + docs note (if needed)

- [x] 3.1 Run lint on tip; if Wired mismatches exist, fix only frontmatter/`## Companion` to match Prefer table (no host id renames, no Complementary thin-wrap); verify lint exit 0 and note fixes in PR body
- [x] 3.2 Optionally add a one-line maintainer pointer in `docs/COMPANION_SKILLS.md` to `npm run lint:prefer-companion` if missing; verify deid/description lints still pass

## 4. Integration checks

- [x] 4.1 Run `openspec validate prefer-companion-lint --strict` and confirm green
- [x] 4.2 Run `npm run lint:prefer-companion`, `npm run lint:skill-description`, and `node --test scripts/lint-prefer-companion.test.mjs`; confirm all green

## Workflow follow-up

- Archive `prefer-companion-lint` on the same tip as implementation
- Commit, push `feat/prefer-lint-ci`, open PR; do not merge
