## 1. Delete the shared renderer and registry

- [x] 1.1 Delete `skills/report-output-discipline/` (SKILL.md, reference.md, scripts/render-core.mjs, render-mermaid.mjs, and their tests)
- [x] 1.2 Delete `skills/goal-driven-queue/scripts/` (render-html, queue-pages, core-bridge, queue-document, queue-labels, queue-open, and their tests)

## 2. Report hosts deliver Markdown only

- [x] 2.1 `tech-review-doc`: remove dependency, prerequisite check, registry row, derived-HTML sentence, relationship row
- [x] 2.2 `test-guide-from-code`: remove dependency, prerequisite check, derived-HTML paragraph
- [x] 2.3 `git-release-finish`: remove dependency, prerequisite check, derived-HTML sentence
- [x] 2.4 `essence-diagnosis`: remove `report-output-discipline` dependency and prerequisite reference, registry row, derived-HTML paragraph
- [x] 2.5 `competitive-research`: remove dependency, discipline reference in prerequisite check, derived-HTML sentence, registry row
- [x] 2.6 `evolution-review`: remove dependency, prerequisite check, derived-HTML sentence, registry row

## 3. Queue and long-run drop HTML

- [x] 3.1 `goal-driven-queue` SKILL.md and reference.md: remove the HTML view section and template lines, review/evidence JSON and pages, gitignore rule; interactive handback opens `verification.md`
- [x] 3.2 `goal-driven-workflow` SKILL.md and reference.md: remove review/evidence pages and JSON, navigation/renderer/adapter text; keep the queue-child evidence list requirement
- [x] 3.3 Remove the "does not write HTML" sentences from `solve-workflow`, `opsx-solve-workflow`, `jira-fix-workflow`, `opsx-jira-fix-workflow`

## 4. Surrounding sync

- [x] 4.1 `system-browser-open-discipline`: example uses `verification.md`; reference states `.md` also opens via system default browser (with Markdown viewer extension); eval updated
- [x] 4.2 `AGENTS.md`: remove `report-output-discipline` dependency mentions and table row; run `node scripts/gen-skill-docs.mjs`
- [x] 4.3 `.gitignore`: remove derived report HTML ignore rules

## 5. Contract tests and specs

- [x] 5.1 Rewrite `scripts/report-output-format-contract.test.mjs` as a negative guard; delete `human-facing-html-contract.test.mjs` and `review-html-flow-contract.test.mjs`
- [x] 5.2 Write this change's delta specs and run `openspec validate --strict decouple-report-output-html`
- [x] 5.3 Archive the change (`openspec archive decouple-report-output-html --yes`), then update the `report-output-format` and `essence-diagnosis` Purpose paragraphs
- [x] 5.4 Verify: `node --test`, `npm run lint:skill-description`, `openspec validate --strict --all`, regenerate skills index and `git diff --exit-code docs/generated/skills-index.md`
