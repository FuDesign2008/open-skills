## Why

Multiple skills author HTML directly for human readers (for example `grill-me-html` round/UI pages and `html-explain` MR/diff pages). They already converge on external reference links, readable light/dark tokens, and visible evidence, but each had to restate link-resolution prose and image conventions on its own. `grill-me-html` had an anchor/bare-key validator, while `html-explain` had no validator step and neither host had a shared static-versus-rich image zoom contract or a reusable in-page lightbox.

A single shared discipline skill keeps HTML-native page rules in one authoritative place with a deterministic, zero-dependency validator and a fixed lightbox snippet, without disturbing the decoupled Markdown-only report format contract.

## What Changes

- Add shared skill `html-page-discipline` (`user-invocable: false`, `version: "1.0.0"`, model-loadable via host `dependencies`, zero `dependencies` of its own):
  - `SKILL.md` (English summary + host workflow + external-repository soft integration) and `reference.md` (full hyperlink resolution, `NON_ISSUE_KEY_PREFIXES`, image priority, profiles, lightbox usage, CLI/API contract).
  - `scripts/validate-html-page.mjs`: zero-dependency, read-only Node CLI and ES module exporting `validateHtmlPageText`, `validateHtmlPageFile`, `isNavigableHref`, `findBareIssueKeys`, and `NON_ISSUE_KEY_PREFIXES`. Supports `static` and `rich` profiles, `--allow-base64` opt-in for standalone single-file distribution, deterministic exit codes 0/1/2, and disk-existence checks for relative image/link targets when `baseDir` is known.
  - `assets/lightbox-snippet.html`: fixed paste-verbatim lightbox (`<style>` + overlay markup with `id="hpd-lightbox"` + `<script>` IIFE using `addEventListener`), scoped light/dark CSS variables, fit/zoom toggle, prev/next and arrow-key wrap-around navigation, Escape/backdrop close, scroll-lock restore, and `data-no-zoom` opt-out.
  - `evals/evals.json` with six routing/behavior cases, enforced by `scripts/skill-invocation-governance.test.mjs`.
- Integrate `grill-me-html` with `html-page-discipline` as a fifth frontmatter dependency:
  - `SKILL.md` and `reference.md` point to `html-page-discipline` for canonical hyperlink rules and add static-profile relative-path clickable image rules.
  - `scripts/validate-html-page.mjs` becomes a thin compatibility wrapper over the shared validator (`profile: "static"`, `requireTargetBlank: false` for non-image anchors, `allowRelativeImageHref: true`, `baseDir` from HTML directory on file/CLI runs) while preserving `--mode round|ui`, `#design-tree-context` in round mode, legacy exports, and error prefixes.
- Integrate `html-explain` with `html-page-discipline` as a second frontmatter dependency (keeping `explain-clearly` out of `dependencies` and version `1.1.0` unchanged):
  - Prerequisite check aborts when either dependency is missing with install commands.
  - Default pipeline applies the static hyperlink/image contract and runs the shared validator with `--profile static` until exit 0 before `system-browser-open-discipline` open.
- Scope boundary: applies only to HTML-native deliverables. It does not render Markdown into HTML, does not convert Markdown reports to HTML, and keeps no artifact registry. `report-output-format` main spec and its contract test are untouched.
- Update `AGENTS.md` dependency quick-reference table, `docs/generated/skills-index.md`, unit/contract tests, and de-identified examples (`example.com`, `git.example.com`, `jira.example.com`, `ABC-123`).

## Capabilities

### New Capabilities

- `html-page-discipline`: shared HTML-native page contract, zero-dependency validator CLI/module, paste-verbatim lightbox snippet, and external-repository soft-dependency lookup/degradation rules.

### Modified Capabilities

- `grill-me-html`: declare `html-page-discipline` strong dependency and adopt static-profile relative-first clickable images validated by the shared static validator wrapper.
- `html-explain`: declare `html-page-discipline` strong dependency alongside `system-browser-open-discipline`, and add hyperlink/image static contract plus pre-open `--profile static` validation to the default pipeline.

## Impact

- **New skill**: `skills/html-page-discipline/{SKILL.md,reference.md,scripts/validate-html-page.mjs,assets/lightbox-snippet.html,evals/evals.json}`
- **Updated skills**: `skills/grill-me-html/{SKILL.md,reference.md,scripts/validate-html-page.mjs,evals/evals.json}`, `skills/html-explain/{SKILL.md,reference.md,assets/page-shell.html,evals/evals.json}` (frontmatter version fields unchanged for both existing hosts)
- **Tests**: new `scripts/html-page-discipline.test.mjs`; `scripts/skill-invocation-governance.test.mjs` target list; dependency-list and AGENTS.md row assertions in `scripts/grill-me-html-contract.test.mjs` and `scripts/html-explain-contract.test.mjs` extended to expect `html-page-discipline` (all original skill body assertions retained; `scripts/grill-me-html-links.test.mjs` completely untouched)
- **Docs & governance**: `AGENTS.md` dependency table, regenerated `docs/generated/skills-index.md`
- **OpenSpec**: archived change `2026-12-28-add-html-page-discipline` merged into `openspec/specs/html-page-discipline/spec.md`, `openspec/specs/grill-me-html/spec.md`, and `openspec/specs/html-explain/spec.md` (whose placeholder Purpose line is replaced with a real Purpose)
