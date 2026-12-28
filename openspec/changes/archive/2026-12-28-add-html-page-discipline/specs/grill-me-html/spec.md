## MODIFIED Requirements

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

### Requirement: Validator rejects non-navigable hrefs and bare issue keys

`scripts/validate-html-page.mjs` MUST wrap `html-page-discipline`'s static validator, rejecting `<a>` missing `http(s)://`/`file://` `href` (relative `href` only on `<a>` wrapping `<img>`) and unlinked `\b[A-Z][A-Z0-9]{1,}-\d+\b` keys outside `<a>`, `<code>`, `<pre>`, `<head>`/`<style>`, comments, and exact `unlinked-ref` tokens except `NON_ISSUE_KEY_PREFIXES`. Bare `!<digits>` MUST NOT be regex-failed. `reference.md` and `SKILL.md` document this.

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

## ADDED Requirements

### Requirement: Static images use relative-first sources and new-tab zoom anchors

`grill-me-html` pages MUST use static-profile images: relative local `src` (saved to disk first) before stable `https://`, no `file://` or base64 `data:` `src` by default. Every content `<img>` (no `data-no-zoom`) MUST be wrapped in `<a href="<relative-or-https>" target="_blank" rel="noopener noreferrer">`. `reference.md` links to `html-page-discipline` and validator commands use `<skill-dir>/scripts/validate-html-page.mjs`.

#### Scenario: UI page screenshot uses relative path wrapped in new-tab anchor

- **WHEN** a UI-issue page embeds a screenshot saved at `.grill-me-html/evidence/shot-1.png` referenced from `.grill-me-html/page.html` as `./evidence/shot-1.png`
- **THEN** the page wraps `<img src="./evidence/shot-1.png" alt="...">` in `<a href="./evidence/shot-1.png" target="_blank" rel="noopener noreferrer">` and passes `--mode ui` validation with exit 0

#### Scenario: Unwrapped, file://, or missing local images fail wrapper validation

- **WHEN** a page contains an unwrapped content `<img>`, `<img src="file:///tmp/a.png">`, a base64 `data:` `src` by default, an `<a>` image link lacking `target="_blank"`, or a missing local `src`/`href` target on file/CLI runs
- **THEN** `validateHtmlText` (with `baseDir` for missing-file checks), `validateHtmlFile`, and the CLI report issues and CLI exits non-zero

#### Scenario: Image checks apply in both round and ui modes

- **WHEN** a `<img>` appears in either `--mode round` or `--mode ui` wrapper validation while pages without `<img>` are checked
- **THEN** shared static image checks run whenever `<img>` is present in either mode and are skipped when no `<img>` exists; `<skill-dir>` resolves to the directory containing `grill-me-html`'s `SKILL.md` rather than cwd-only `skills/...`
