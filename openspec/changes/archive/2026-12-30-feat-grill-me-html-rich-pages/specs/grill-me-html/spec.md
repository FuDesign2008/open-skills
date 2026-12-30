# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Interview follows grilling rounds and always writes one static round page`
- TO: `### Requirement: Interview follows grilling rounds and always writes one HTML round page`
- FROM: `### Requirement: Round pages are static with OS light/dark tokens`
- TO: `### Requirement: Round pages use static or rich profiles with OS light/dark tokens`
- FROM: `### Requirement: On-demand single-question explanation generates a static HTML page`
- TO: `### Requirement: On-demand single-question explanation generates an HTML page`
- FROM: `### Requirement: UI-issue branch writes a generic static expression page`
- TO: `### Requirement: UI-issue branch writes a generic HTML expression page`
- FROM: `### Requirement: Static images use relative-first sources and new-tab zoom anchors`
- TO: `### Requirement: Images follow the selected presentation profile`

## MODIFIED Requirements

### Requirement: Interview follows grilling rounds and always writes one HTML round page

In grilling mode, the agent MUST follow `grilling`'s design-tree protocol and MUST write one HTML page for every round without deciding whether the user will understand each question. The agent MUST select the static or rich presentation profile according to the page contract and MUST NOT substitute a chat-only round.

#### Scenario: Every round produces a round page

- **WHEN** the agent computes the frontier for a grilling round with one or more questions
- **THEN** the agent writes one new HTML page for that round containing all frontier questions and their design-tree context, without asking whether the user needs HTML

#### Scenario: Simple round still produces HTML

- **WHEN** a round contains a question the agent could explain briefly in chat
- **THEN** the agent still writes and opens one HTML round page and keeps only the brief round summary in chat

### Requirement: Round pages use static or rich profiles with OS light/dark tokens

Round pages MUST default to `static`; use `rich` when branch, state, or sequence interaction materially improves understanding. Static pages MUST contain no scripts. Rich pages MAY use display-oriented scripts and controls, but answers MUST stay in chat and core content MUST remain readable without interaction. Inline CSS MUST use shell custom properties, `color-scheme: light dark`, a dark `prefers-color-scheme` block overriding tokens only, and `var(--*)` in component rules.

#### Scenario: Page has no scripts or answer controls

- **WHEN** the agent writes a static round page
- **THEN** the page contains no scripts or interactive answer controls and uses the light/dark token scheme

#### Scenario: Default page uses static presentation

- **WHEN** the round's questions, options, evidence, and recommendations are clear without interactive exploration
- **THEN** the agent uses the static profile with no scripts and the light/dark token scheme

#### Scenario: Rich page supports exploration without capturing answers

- **WHEN** switching branches, states, or steps would materially improve understanding
- **THEN** the agent may use rich display controls and scripts while keeping the question, options, and recommendation visible in the page and the answer exchange in chat, without a page form submission

### Requirement: On-demand single-question explanation generates an HTML page

When the user asks for an HTML explanation of one question, including inside a plain `grilling` session, the agent MUST write a new HTML page focused on that question using the selected static or rich profile and design-tree context, open it via `system-browser-open-discipline`, return the path in chat, and keep the grilling round waiting for the user's answer.

#### Scenario: User asks to explain Q2 in HTML

- **WHEN** during a grilling session the user says 「看不懂 Q2」 or 「用 HTML 解释这个问题」
- **THEN** the agent writes a new `.grill-me-html/*.html` page focused on that question with design-tree context, opens it via the system browser discipline, and returns the path

#### Scenario: Single-question explanation benefits from interaction

- **WHEN** the requested question concerns behavior that is clearer through branch, state, or sequence exploration
- **THEN** the agent uses the rich profile while preserving a visible static summary and keeping the original round waiting

### Requirement: UI-issue branch writes a generic HTML expression page

When the user asks to express or explain a UI issue in HTML, the agent MUST write an HTML page under `.grill-me-html/` with the reference outline: issue statement and original screenshot, component/code location, reproduction path and environment, evidence, root-cause analysis, candidate fix comparison and recommendation, and open questions. The page MUST use the selected static or rich profile and MUST NOT bind to any platform-specific fix or acceptance workflow gate.

#### Scenario: UI issue page requests open questions

- **WHEN** the user asks for a UI issue HTML page
- **THEN** the page covers the reference outline and ends with the open questions that need the user's confirmation

#### Scenario: UI states benefit from interactive comparison

- **WHEN** comparing UI states or stepping through a reproduction sequence would make the issue clearer
- **THEN** the agent may use rich display controls while keeping the evidence, analysis, recommendation, and open questions readable without interaction

### Requirement: UI-issue branch is evidence-honest

When real-device screenshots or measurements are available the agent MUST use them; otherwise it MUST analyze statically from the user's screenshot/description/code references and explicitly mark the gaps as not reproduced on a real device, without inventing measurements or design values.

#### Scenario: UI issue with static evidence only

- **WHEN** the user asks for a UI issue HTML page but provides only a screenshot and description
- **THEN** the agent writes the UI-issue page from the available evidence and marks the not-reproduced-on-real-device gaps explicitly

### Requirement: Validator rejects non-navigable hrefs and bare issue keys

`scripts/validate-html-page.mjs` MUST use the shared validator with default `static` and optional `rich`. Both profiles MUST reject anchors lacking `http(s)://`/`file://` `href` (relative only for image anchors) and bare `\b[A-Z][A-Z0-9]{1,}-\d+\b` keys outside `<a>`, `<code>`, `<pre>`, `<head>`/`<style>`, comments, and exact `unlinked-ref`, except `NON_ISSUE_KEY_PREFIXES`. Bare `!<digits>` MUST NOT be regex-failed; docs MUST cover both profiles.

#### Scenario: Placeholder or empty href fails validation

- **WHEN** a generated page contains `<a href="#">ABC-123</a>` or `<a href="">MR !42</a>` or `<a>ABC-123</a>` in non-comment markup
- **THEN** `validateHtmlText` returns an issue describing the non-navigable `href` and CLI validation exits non-zero

#### Scenario: Bare issue key fails while linked, code, and exempt forms pass

- **WHEN** a page has `ABC-123` as plain text in `<main>` outside exempt elements
- **THEN** `validateHtmlText` reports an unlinked issue-like reference
- **WHEN** the same token is inside `<a href="https://jira.example.com/browse/ABC-123">`, `<code>`, or `<span class="unlinked-ref">`
- **THEN** the bare-reference check passes

#### Scenario: Common non-issue tokens pass

- **WHEN** body text mentions `UTF-8`, `HTTP-2`, `SHA-256`, or bare `!42` without links
- **THEN** the bare-reference check does not flag them

#### Scenario: Rich profile permits display scripts without changing link checks

- **WHEN** a page using the rich profile contains a display-oriented script and otherwise satisfies the shared rich-page contract
- **THEN** validation accepts the script and continues to reject invalid hrefs and bare issue keys

#### Scenario: Default profile remains static

- **WHEN** the wrapper is called without a profile option for a page containing a script
- **THEN** validation rejects the script exactly as before

### Requirement: Images follow the selected presentation profile

Static-profile pages MUST retain relative-first image sources and new-tab zoom anchors. Rich-profile pages MUST follow `html-page-discipline`'s rich image contract, including its lightbox requirement when content images are present. Both profiles MUST reject `file://` image sources and base64 images by default, and validator commands MUST use `<skill-dir>/scripts/validate-html-page.mjs`.

#### Scenario: UI page screenshot uses relative path wrapped in new-tab anchor

- **WHEN** a static UI-issue page embeds a screenshot saved at `.grill-me-html/evidence/shot-1.png` referenced from `.grill-me-html/page.html` as `./evidence/shot-1.png`
- **THEN** the page wraps `<img src="./evidence/shot-1.png" alt="...">` in `<a href="./evidence/shot-1.png" target="_blank" rel="noopener noreferrer">` and passes `--mode ui` validation with exit 0

#### Scenario: Unwrapped, file://, or missing local images fail wrapper validation

- **WHEN** a static page contains an unwrapped content `<img>`, `<img src="file:///tmp/a.png">`, a base64 `data:` `src` by default, an `<a>` image link lacking `target="_blank"`, or a missing local `src`/`href` target on file/CLI runs
- **THEN** `validateHtmlText` (with `baseDir` for missing-file checks), `validateHtmlFile`, and the CLI report issues and CLI exits non-zero

#### Scenario: Image checks apply in both round and ui modes

- **WHEN** a `<img>` appears in either `--mode round` or `--mode ui` wrapper validation while pages without `<img>` are checked
- **THEN** the selected profile's shared image checks run whenever `<img>` is present in either mode and are skipped when no `<img>` exists; `<skill-dir>` resolves to the directory containing `grill-me-html`'s `SKILL.md` rather than cwd-only `skills/...`

#### Scenario: Rich page with a content image supplies the shared lightbox

- **WHEN** a rich page contains a content image and the shared rich lightbox markup and behavior
- **THEN** validation accepts the image without requiring the static new-tab zoom anchor
- **WHEN** the same rich page omits the required lightbox
- **THEN** validation reports the missing rich-image requirement
