# Proposal

## Why

`grill-me-html` currently forces every page through the static validator, which prevents interactive explanations even when decision branches, state transitions, or process exploration would be clearer with controlled interaction. The skill should keep HTML as its presentation medium while allowing the agent to choose static or interactive HTML according to the subject.

## What Changes

- Keep the existing contract that every grilling round, on-demand question explanation, and UI-issue request produces and opens an HTML page; do not add a chat-only mode.
- Add a `static` / `rich` presentation-profile choice, with `static` as the default and `rich` for interactions that reduce understanding or decision cost.
- Allow display-oriented interaction in rich pages while keeping answers in the chat and retaining brief chat summaries with page paths.
- Extend the local validator wrapper with an orthogonal `--profile static|rich` option, defaulting to `static`, and document the corresponding image and script contracts.
- Update contract tests, eval expectations, generated skill metadata, and related documentation without changing shared `html-page-discipline` defaults.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `grill-me-html`: HTML output remains mandatory, but round, single-question, and UI-issue pages may use static or rich presentation profiles with profile-specific validation.

## Impact

- `skills/grill-me-html/SKILL.md`, `reference.md`, `evals/evals.json`
- `skills/grill-me-html/scripts/validate-html-page.mjs`
- `scripts/grill-me-html-contract.test.mjs`, focused validator tests
- `AGENTS.md`, `docs/COMPANION_SKILLS.md`, `docs/generated/skills-index.md`
- `openspec/specs/grill-me-html/spec.md` after archive

No dependency, shared-validator, installation, or public API changes are planned beyond the backward-compatible wrapper options.
