# Proposal

## Why

`report-output-discipline` binds every human-read report to "Markdown source + derived HTML": hosts must declare the discipline, call the shared renderer, append a gitignore rule, and report both paths. Browsers can run a Markdown viewer extension, so a Markdown file written for humans no longer needs an HTML twin. HTML-first products (concept explanation pages, MR/diff explain pages) already own their HTML contract. Keeping the two formats bound forces report hosts and the queue/long-run machinery to carry a rendering pipeline nobody needs.

This change separates them: write Markdown means write only Markdown; write HTML means write HTML directly.

## What Changes

- **BREAKING** Delete the `report-output-discipline` skill (including the product registry, `reference.md`, `scripts/render-core.mjs`, `scripts/render-mermaid.mjs`, and their tests). The library has no shared report renderer, no artifact registry, and no "human report must derive HTML" obligation.
- **BREAKING** Report hosts (`tech-review-doc`, `test-guide-from-code`, `git-release-finish`, `essence-diagnosis`, `competitive-research`, `evolution-review`) deliver Markdown only: remove the dependency declaration and prerequisite check, renderer call, `.gitignore` rule requirement, "both paths" reporting, and registry references.
- **BREAKING** `goal-driven-queue` and `goal-driven-workflow` drop all HTML views: no task-card/triage/progress/verification/report HTML views and no review/evidence pages. Delete the queue's `scripts/` (render-html.mjs, queue-pages.mjs, core-bridge.mjs, queue-document.mjs, queue-labels.mjs, queue-open.mjs, and tests). Standalone long runs stop writing `review.json`/`evidence.json` and `review.html`/`evidence.html`. An interactive queue handback opens `verification.md` (still via `system-browser-open-discipline`).
- Machine/structured artifacts keep Markdown or JSON; HTML products (`explain-clearly`, `html-explain`) write HTML directly with no Markdown source. Both rules stay.
- The `report-output-format` capability is rewritten to the single-primary-format contract, replacing the registry/derivation/renderer requirements.
- Queue-child engines keep the completion-report content rule (problem, cause, completed fix, evidence list); only the "does not write HTML" sentence is dropped.
- `system-browser-open-discipline` states that `.md` and `.html` both open through the system default browser, with a Markdown viewer extension rendering `.md`.
- Contract tests become a negative guard against re-introducing `report-output-discipline`, `render-core`, derived-HTML obligations, or queue HTML views.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `report-output-format`: remove the 17 registry/derivation/renderer requirements; add 5 requirements — report artifacts deliver Markdown only, machine/structured artifacts keep their source format, HTML products write HTML directly, conversation-level conclusions need no file, and no shared renderer/registry.
- `goal-queue`: remove 11 HTML-view/review-page/evidence-page/renderer requirements; modify the progress-and-package, human per-card verification, language, and system-browser dependency requirements.
- `goal-run`: remove 3 standalone review/evidence HTML and open-rule requirements; rename and modify the queue-child report requirement; modify the system-browser dependency requirement.
- `tech-review-doc`, `essence-diagnosis`, `competitive-research`, `evolution-review`: drop the derived-HTML obligation and renderer fallback scenarios from their report sink requirements.
- `jira-fix-workflow`, `opsx-jira-fix-workflow`, `opsx-solve-workflow`: drop the `and not write HTML` suffix and the HTML prohibition sentence from the queue-child report requirement.

## Impact

- Deletes `skills/report-output-discipline/` (6 files) and `skills/goal-driven-queue/scripts/` (8 files).
- Modifies 8 host skills (renamed above plus `goal-driven-queue`, `goal-driven-workflow`) and their reference/template references; modifies the queue-child report sentences in `solve-workflow`, `opsx-solve-workflow`, `jira-fix-workflow`, `opsx-jira-fix-workflow`; updates `system-browser-open-discipline` examples, reference, and eval.
- Updates `AGENTS.md` dependency columns and skill table row; regenerates `docs/generated/skills-index.md`.
- Deletes 2 old contract tests and rewrites `scripts/report-output-format-contract.test.mjs` as a negative guard.
- Updates `.gitignore` to drop `.goal-driven/**/*.html` and `docs/reports/**/*.html` derivation ignores.
- `explain-clearly` and `html-explain` direct-HTML contracts stay unchanged.
