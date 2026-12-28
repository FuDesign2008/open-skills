## MODIFIED Requirements

### Requirement: Skill is user-invocable with system-browser strong dependency

`html-explain` MUST set `user-invocable: true` and MUST declare `system-browser-open-discipline` and `html-page-discipline` in frontmatter `dependencies`. It MUST NOT list `explain-clearly` in frontmatter `dependencies`. When either declared dependency is missing, the agent MUST abort with install guidance and MUST NOT open an IDE-integrated preview as a substitute or silently degrade.

#### Scenario: Direct trigger for an MR HTML explain

- **WHEN** the user invokes `/html-explain`, 「用 HTML 解释」, 「HTML 解释这个 MR」, 「解释这个合并请求」, or 「看不懂这个改动」 about an MR/PR/diff/local change
- **THEN** the agent runs `html-explain` (not a chat-only dump and not `explain-clearly` by default)

#### Scenario: Missing system-browser dependency aborts

- **WHEN** `system-browser-open-discipline` is absent from the environment
- **THEN** the agent aborts with install guidance and does not claim the HTML was shown in a browser

#### Scenario: Missing html-page-discipline dependency aborts

- **WHEN** `html-page-discipline` is absent from the environment while `system-browser-open-discipline` is present
- **THEN** the agent aborts with install guidance for `html-page-discipline` and does not claim validation or browser open succeeded

## ADDED Requirements

### Requirement: Default pipeline applies static hyperlink/image contract and validates before open

Before opening a default page, `html-explain` MUST apply `html-page-discipline`'s `static` profile contract for hyperlinks and images and run `node <html-page-discipline-dir>/scripts/validate-html-page.mjs <page.html> --profile static`, fixing issues until exit 0 before `system-browser-open-discipline` opens the page. `<html-page-discipline-dir>` MUST resolve from skill installation paths rather than cwd-relative `skills/...` alone.

#### Scenario: MR links and relative zoomable images validate before browser open

- **WHEN** an MR explain page cites `MR !123` with a known URL and includes a screenshot saved under `.html-explain/evidence/`
- **THEN** cited Jira/MR/GitHub/doc URLs render as `<a href="<verified-url>" target="_blank" rel="noopener noreferrer">original identifier</a>` from verified sources (`<span class="unlinked-ref">` fallback, no guessed domains or `#` hrefs), screenshots use relative `src` wrapped in `<a href="./..." target="_blank" rel="noopener noreferrer">`, and the page passes `--profile static` validation before `system-browser-open-discipline` opens it

#### Scenario: Validator path resolution uses installed skill directories

- **WHEN** `html-explain` locates `<html-page-discipline-dir>` on a machine where skills are installed globally or in sibling directories
- **THEN** it checks `HTML_PAGE_DISCIPLINE_DIR`, sibling `../html-page-discipline` relative to this skill's own directory, `~/.agents/skills/html-page-discipline`, and `~/.claude/skills/html-page-discipline` in order and runs the validator from that directory's `scripts/validate-html-page.mjs`

#### Scenario: Validator failure blocks browser open until fixed

- **WHEN** the shared validator exits 1 on a written `.html-explain/*.html` page
- **THEN** the agent fixes the reported issues and re-runs validation until exit 0 rather than opening the invalid page in a browser
