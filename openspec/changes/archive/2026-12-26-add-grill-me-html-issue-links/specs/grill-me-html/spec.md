## ADDED Requirements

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

`scripts/validate-html-page.mjs` MUST reject `<a>` tags missing a `http://`, `https://`, or `file://` `href`, and unlinked keys matching `\b[A-Z][A-Z0-9]{1,}-\d+\b` outside `<a>`, `<code>`, `<pre>`, `<head>`/`<style>`, comments, and `unlinked-ref` elements, except documented non-issue prefixes (`UTF`, `HTTP`, `SHA`, etc.). Bare `!<digits>` MUST NOT be regex-failed. `reference.md` documents and `round-shell.html` exemplifies this contract; `SKILL.md` summarizes and links to `reference.md`.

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
