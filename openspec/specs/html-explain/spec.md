# html-explain Specification

## Purpose
Lightweight HTML explanation of merge requests, pull requests, diffs, and local changes: write a direct five-section HTML-native page applying shared static hyperlink and image rules, validate it with html-page-discipline before opening, and open it via system-browser-open-discipline.

## Requirements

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

### Requirement: Default path writes a five-section lightweight HTML page

For MR/PR/diff/local-change subjects, the agent MUST gather evidence, write a new HTML file under `.html-explain/` named `<topic-slug>-<local-YYYYMMDD-HHmm>.html`, and structure the page with a title, one-sentence summary, and exactly five content sections. The agent MUST NOT edit the workspace gitignore for this directory.

#### Scenario: Five-section page for a merge request

- **WHEN** the user asks for an HTML explanation of a merge request or diff
- **THEN** the agent writes a new `.html-explain/*.html` file with five sections covering what changed, why it matters, key files/areas, risks or follow-ups, and how to verify — plus a title and one-liner

#### Scenario: Chat returns path only

- **WHEN** the HTML file has been written and opened (or open was skipped with path printed)
- **THEN** the chat reply gives the file path and does not paste the full explanation body

### Requirement: Human-view open uses system-browser-open-discipline

After writing the HTML (or after an escalated HTML page is ready), the agent MUST load and follow `system-browser-open-discipline` to open the file for human view. This skill owns that open and the chat closeout even when escalation produced the page.

#### Scenario: Open via system browser discipline

- **WHEN** a new explain HTML file is ready for the human
- **THEN** the agent opens it via `system-browser-open-discipline` (system default browser), not Simple Browser or in-editor preview

### Requirement: Escalation to explain-clearly is optional and shape-gated

The agent MUST stay on the lightweight five-section path when the ask is primarily "what this change did". The agent MAY optionally load `explain-clearly` with form fixed to HTML ONLY when the subject is mainly a concept, mechanism, or protocol shape. After escalation, `html-explain` MUST still own system-browser open and chat path closeout.

#### Scenario: Concept subject escalates

- **WHEN** the user's ask is mainly "what is X / how does X work" about a mechanism or protocol (even if an MR is mentioned as context)
- **THEN** the agent MAY load `explain-clearly` with form fixed to HTML, then open and close out via this skill

#### Scenario: Change-subject stays on the lightweight path

- **WHEN** the user wants to understand what an MR/PR/diff/local change did
- **THEN** the agent stays on the five-section lightweight path and does not load `explain-clearly`

### Requirement: Skill text stays deid-safe with public placeholders

Skill body, reference, assets, and evals MUST use generic placeholders (for example `example.com`, `my-project`) and MUST NOT embed internal company names, internal domains, or internal Jira IDs.

#### Scenario: Sample MR URL uses example.com

- **WHEN** the skill documents a sample merge-request URL
- **THEN** it uses a public placeholder such as `https://example.com/group/project/-/merge_requests/123`

### Requirement: HTML pages MUST remain readable under OS light and dark

`html-explain` HTML pages MUST set `color-scheme: light dark` and MUST express author colors through CSS custom properties that switch under `prefers-color-scheme`. Component styles MUST use those tokens so body, surface, and text stay readable when the OS prefers dark or light. The reference shell MUST contain no script.

#### Scenario: Dark OS preference keeps contrast readable

- **WHEN** the operating system prefers dark and the page follows the reference shell tokens
- **THEN** body, surface, and text colors remain readable with adequate contrast via the dark token overrides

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
