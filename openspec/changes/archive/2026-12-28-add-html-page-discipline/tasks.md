## 1. Shared skill

- [x] 1.1 Create `skills/html-page-discipline/SKILL.md` (`user-invocable: false`, `version: "1.0.0"`, no `disable-model-invocation`, single-line description with Chinese triggers, English body, Page Contract summary, host workflow, external-repository soft integration, links to all supporting files)
- [x] 1.2 Create `skills/html-page-discipline/reference.md` with full hyperlink resolution examples, `NON_ISSUE_KEY_PREFIXES`, image priority, profiles, lightbox usage, CLI flags/exit codes, and programmatic API options
- [x] 1.3 Implement `skills/html-page-discipline/scripts/validate-html-page.mjs` (linear tokenizer, bare-key scan, anchor/image/readability checks, `static`/`rich` profiles, CLI exit 0/1/2, zero external imports)
- [x] 1.4 Create `skills/html-page-discipline/assets/lightbox-snippet.html` (`hpd-*` ids, scoped light/dark CSS tokens, delegation on `main`, zoom/prev/next/keyboard/scroll-lock features, `data-no-zoom` support)
- [x] 1.5 Add `skills/html-page-discipline/evals/evals.json` with 6 de-identified cases and register `html-page-discipline` in `scripts/skill-invocation-governance.test.mjs`

## 2. Host integrations

- [x] 2.1 Add `html-page-discipline` to `grill-me-html` frontmatter `dependencies` and update its `SKILL.md` / `reference.md` hyperlink pointer and static image contract
- [x] 2.2 Replace `grill-me-html/scripts/validate-html-page.mjs` with a thin wrapper over the shared validator preserving legacy exports, modes, and message substrings; add image eval case to `grill-me-html` `evals.json`
- [x] 2.3 Add `html-page-discipline` to `html-explain` frontmatter `dependencies` (keeping version `1.1.0` and excluding `explain-clearly`); update prerequisite abort, hyperlink/image contract, and `--profile static` validation before Open in `SKILL.md`, `reference.md`, `assets/page-shell.html`, and `evals.json`

## 3. Tests, docs, and OpenSpec

- [x] 3.1 Add `scripts/html-page-discipline.test.mjs` covering validator API, CLI, snippet, wrapper, and host wiring
- [x] 3.2 Update `AGENTS.md` dependency table and extend AGENTS.md-row/dependency assertions in host contract tests
- [x] 3.3 Write OpenSpec delta and main specs for `html-page-discipline`, `grill-me-html`, and `html-explain`, then validate strict specs and full `npm test`
