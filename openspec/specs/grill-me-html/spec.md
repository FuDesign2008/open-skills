# grill-me-html Specification

## Purpose
HTML-first grilling host on top of the grilling design-tree interview: always writes an HTML page per round, supports static or rich presentation for round, on-demand single-question, and UI-issue pages, and keeps answers in chat.

## Requirements

### Requirement: Skill is a user-invocable thin host with declared dependencies

`grill-me-html` MUST set `user-invocable: true` and declare `grilling`, `system-browser-open-discipline`, `explain-clearly`, `html-explain`, and `html-page-discipline` in `dependencies`. It MUST delegate design-tree protocol to `grilling` and load `html-page-discipline` for shared HTML rules. Missing any dependency MUST abort with install guidance.

#### Scenario: Direct trigger starts HTML-first grilling

- **WHEN** the user says 「grill-me-html」, 「HTML 版 grill-me」, or 「用 HTML 拷问我」 with a plan/design/decision
- **THEN** the agent runs `grill-me-html` as a thin host over `grilling`

#### Scenario: Missing dependency aborts

- **WHEN** any declared dependency (`grilling`, `system-browser-open-discipline`, `explain-clearly`, `html-explain`) is absent from the environment
- **THEN** the agent aborts with install guidance and does not claim the HTML was produced or opened

#### Scenario: Missing html-page-discipline dependency aborts

- **WHEN** `html-page-discipline` is absent from the environment while the other dependencies are present
- **THEN** the agent aborts with install guidance and does not produce or open the HTML page

### Requirement: Interview follows grilling rounds and always writes one HTML round page

In grilling mode, the agent MUST follow `grilling`'s design-tree protocol and MUST write one HTML page for every round without deciding whether the user will understand each question. The agent MUST select the static or rich presentation profile according to the page contract and MUST NOT substitute a chat-only round.

#### Scenario: Every round produces a round page

- **WHEN** the agent computes the frontier for a grilling round with one or more questions
- **THEN** the agent writes one new HTML page for that round containing all frontier questions and their design-tree context, without asking whether the user needs HTML

#### Scenario: Simple round still produces HTML

- **WHEN** a round contains a question the agent could explain briefly in chat
- **THEN** the agent still writes and opens one HTML round page and keeps only the brief round summary in chat

### Requirement: Round page carries question detail and design-tree context

Each round page MUST contain a title and one-sentence subject, design-tree context (settled decisions summary, the round's position in the tree, and which downstream questions each answer unlocks), and one block per frontier question: the restated question, why it matters, an options comparison table, a causal/flow diagram when the subject has that shape, and the recommended answer with its consequence.

#### Scenario: Round page with design-tree context

- **WHEN** the agent writes the HTML page for a grilling round
- **THEN** the page shows settled decisions, the current round's position, each question's option table and recommendation, and downstream unlock effects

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

### Requirement: Chat keeps the brief round and HTML carries the deep explanation

After writing and opening a round page, the agent MUST keep the chat reply to the brief round — each question's number and title, its one-line recommended answer, and the HTML page path — and MUST NOT paste the full page body into chat.

#### Scenario: Brief round in chat with page path

- **WHEN** the round page has been written and opened (or open was skipped with the path printed)
- **THEN** the chat reply lists the brief numbered questions with one-line recommendations and the page path, not the full explanation body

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

### Requirement: Output naming and human-view open

The agent MUST write each page to `.grill-me-html/<topic-slug>-<local-YYYYMMDD-HHmm>.html` at the workspace root, creating the directory when needed, writing a new file every time, leaving prior files in place, and MUST NOT edit the workspace `.gitignore`. The agent MUST open the page for human view by loading and following `system-browser-open-discipline`.

#### Scenario: Page written and opened via system browser

- **WHEN** a new `.grill-me-html/*.html` page is ready for the human
- **THEN** the agent opens it via `system-browser-open-discipline` (system default browser), not an IDE simple browser or in-editor preview

### Requirement: Skill text stays deid-safe and platform-neutral

Skill body, reference, shell asset, and evals MUST use generic public placeholders (for example `example.com`, `my-project`) and MUST NOT embed internal company names, internal domains, or internal Jira IDs. Instructions MUST describe intent without enumerating platform-specific tools.

#### Scenario: Sample identifiers use public placeholders

- **WHEN** the skill documents an example subject or URL
- **THEN** it uses public placeholders such as `example.com/my-project`

### Requirement: External references render as new-tab anchors with original identifiers

Every `grill-me-html` page (round, on-demand single-question, and UI-issue) MUST render cited Jira issues, merge requests, GitHub issues/PRs, and external doc/design URLs in visible body text as `<a href="..." target="_blank" rel="noopener noreferrer">original identifier</a>`. Link text MUST preserve the original key or MR token rather than generic labels such as "click here".

#### Scenario: Known full URL becomes a new-tab anchor

- **WHEN** a page body cites an issue or MR whose full URL is known from conversation or tool output
- **THEN** the page renders `<a href="<full-url>" target="_blank" rel="noopener noreferrer">` with link text showing the original identifier (such as `ABC-123` or `MR !42`)

### Requirement: Anchor href resolution never guesses domains

`href` values MUST resolve in priority order: (1) full URL already in conversation/tool output; (2) Jira base URL from a known session Jira URL or Jira CLI config, or GitLab web base derived from `git remote get-url origin`; (3) read-only tool lookup. The agent MUST NOT guess hostnames. When no trustworthy URL resolves, the token MUST be wrapped in `<span class="unlinked-ref">KEY-123</span>`.

#### Scenario: Bare MR iid resolved from git remote

- **WHEN** a page body cites `MR !42` and the repository has GitLab remote `git@git.example.com:group/my-project.git`
- **THEN** the link target is derived as `https://git.example.com/group/my-project/-/merge_requests/42` rather than guessed

#### Scenario: Unresolvable base URL uses unlinked-ref span

- **WHEN** a body cites an issue key but no trustworthy base URL is available after the resolution steps
- **THEN** the key is rendered inside `<span class="unlinked-ref">...</span>` without a fabricated domain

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
