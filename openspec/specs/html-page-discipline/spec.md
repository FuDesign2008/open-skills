# html-page-discipline Specification

## Purpose

Shared page-quality discipline for HTML-native deliverables (pages whose own contract is to author HTML directly for human readers): verified external reference hyperlinks, relative-first image source priority, static and rich image click-to-zoom profiles, light/dark readability tokens, a zero-dependency read-only validator CLI/module, and a fixed paste-verbatim lightbox snippet, while keeping Markdown reports in Markdown and maintaining no artifact registry.

## Requirements

### Requirement: Skill metadata and HTML-native host loading

`html-page-discipline` MUST set `name: html-page-discipline`, `version: "1.0.0"`, and `user-invocable: false`, without `disable-model-invocation` or `dependencies`. Its single-line double-quoted `description` MUST be under 1024 chars with Chinese triggers and a Do NOT use boundary. `SKILL.md` and `reference.md` MUST be English, and `SKILL.md` MUST link `reference.md`, `assets/lightbox-snippet.html`, and `scripts/validate-html-page.mjs`.

#### Scenario: Frontmatter and supporting links follow conventions

- **WHEN** checking `skills/html-page-discipline/SKILL.md` frontmatter and links
- **THEN** `user-invocable` is `false`, `disable-model-invocation` is unset, `description` is a single double-quoted line with Chinese triggers and Do NOT use boundary, and all three supporting files are linked

#### Scenario: User-invocable false skill is loaded by host dependencies

- **WHEN** host skills integrate `html-page-discipline` as a shared discipline
- **THEN** hosts declare it in frontmatter `dependencies` and load it before writing HTML, then validate after writing and fix issues until exit 0 before browser open

### Requirement: HTML-native scope excludes Markdown conversion and registries

The skill MUST apply only to deliverables whose own contract is to author HTML directly. It MUST NOT render Markdown into HTML, MUST NOT convert Markdown reports into HTML pages, and MUST NOT classify or register report artifacts. Report-format contracts remain owned by their respective report skills.

#### Scenario: Markdown report conversion request is out of scope

- **WHEN** a user asks to convert a Markdown report into HTML or maintain a report artifact registry
- **THEN** `html-page-discipline` is not used for Markdown conversion or artifact registry management and the report keeps its own Markdown format

### Requirement: External references render as verified new-tab anchors

Cited Jira issues, GitLab MRs (`!iid`/URLs), GitHub issues/PRs, and doc/Figma URLs in visible text MUST render as `<a href="<resolved-url>" target="_blank" rel="noopener noreferrer">original identifier</a>` keeping the original key. Every `<a>` MUST have a real `href` (`http://`, `https://`, `file://`, or relative path only on `<a>` wrapping `<img>`); `#...`, empty, `data-href`, or `xlink:href` fails with message starting `Anchor tags must have`.

#### Scenario: Known URL renders new-tab anchor with original identifier

- **WHEN** a page cites `ABC-123` with known URL `https://jira.example.com/jira/browse/ABC-123` or `MR !42` with URL `https://git.example.com/group/my-project/-/merge_requests/42`
- **THEN** the anchor text is `ABC-123` or `MR !42` and the `<a>` includes `href` with that URL, `target="_blank"`, and `rel="noopener noreferrer"`

#### Scenario: Placeholder or decoy href fails validator

- **WHEN** non-comment markup contains `<a href="#">ABC-1</a>`, `<a href="#q2">ABC-1</a>`, `<a href="">ABC-1</a>`, `<a data-href="https://example.com">ABC-1</a>`, `<a xlink:href="https://example.com">ABC-1</a>`, or `<a>ABC-1</a>`
- **THEN** validation fails with an issue starting with `Anchor tags must have`

### Requirement: Href resolution uses verified sources and unlinked-ref fallback

`href` MUST resolve from verified sources in order: full URL in session/tool output; verified Jira base (from `/browse/<KEY>` URL keeping context path, or CLI config), GitLab base from `git remote get-url origin`, or GitHub remote base; read-only CLI/API lookup. Never guess domains; unresolved tokens MUST use `<span class="unlinked-ref">` with exact class token. `<code>`/`<pre>` tokens stay verbatim.

#### Scenario: Context path and GitLab SSH remote forms resolve correctly

- **WHEN** session Jira URL is `https://jira.example.com/jira/browse/OLD-7`, remote is `ssh://git@git.example.com:2222/group/sub/my-project.git` (or `git@git.example.com:group/sub/my-project.git`), and an HTTPS remote uses explicit port `https://git.example.com:8443/group/sub/my-project.git`
- **THEN** `ABC-123` resolves to `https://jira.example.com/jira/browse/ABC-123`, GitLab `!42` resolves to `https://git.example.com/group/sub/my-project/-/merge_requests/42` (SSH transport port dropped, nested groups kept), and the HTTPS port remote resolves to `https://git.example.com:8443/group/sub/my-project/-/merge_requests/42`

#### Scenario: Unresolved reference uses exact unlinked-ref class token

- **WHEN** an issue key cannot be resolved from verified sources and is placed in `<span class="muted unlinked-ref">ABC-123</span>` while `XYZ-99` is placed in `<span class="unlinked-ref-extra">XYZ-99</span>`
- **THEN** `ABC-123` is exempt from bare-key failure and `XYZ-99` fails bare-key validation

### Requirement: Bare issue-key scan uses allowlist and prompt-only MR bang rule

Visible body text outside `<a>`, `<code>`, `<pre>`, `<head>`, `<style>`, HTML comments, `unlinked-ref` elements, and `<style>`/`<script>` raw-text bodies MUST be scanned for `[A-Z][A-Z0-9]{1,}-\d+` keys excluding prefixes in `NON_ISSUE_KEY_PREFIXES`, returning a single issue starting with `Unlinked issue-like reference(s)` listing offending tokens. Bare `!<digits>` MUST NOT be regex-failed; linking `!iid` to a resolved MR base URL is a prompt-level rule.

#### Scenario: Allowlist prefixes pass

- **WHEN** visible body text contains `UTF`, `HTTP`, `HTTPS`, `SHA`, `MD`, `ISO`, `RFC`, `TLS`, `SSL`, `ASCII`, `ECMA`, `IEEE`, `GB`, `GBT`, `IP`, `TCP`, `UDP`, `SSH`, `ES`, `USB`, `PCI`, `HDMI` keys such as `UTF-8`, `HTTP-2`, and `SHA-256`
- **THEN** `NON_ISSUE_KEY_PREFIXES` contains those 22 prefixes and the bare-key check returns no issues for them

#### Scenario: Unlinked key fails while linked, code, and raw-text forms pass

- **WHEN** a page has bare `ABC-123` in `<main>` text alongside `<a href="https://example.com/ABC-123">LNK-1</a>`, `<code>CODE-1</code>`, `<pre>PRE-1</pre>`, `<style>.a::before{content:"CSS-1"}</style>`, and bare `!42`
- **THEN** `findBareIssueKeys` returns `["ABC-123"]` (deduplicated) and bare-key validation fails only for `ABC-123`

### Requirement: Image source priority favors relative local files

Image `src` priority MUST be relative local path (`./evidence/...` relative to the HTML file) over stable `https://` URL over base64 `data:` as last resort. Local screenshots MUST be saved to disk first; `src` starting with `file:` MUST fail in every profile; relative `src` MUST exist on disk when `baseDir` is set. `data:` `src` MUST fail unless `allowBase64` or `--allow-base64` is explicitly enabled for single-file standalone distribution.

#### Scenario: Relative screenshot passes and missing or file:// src fails

- **WHEN** `evidence/shot-1.png` exists next to the HTML and is referenced by relative `src`, versus a missing relative `src` or `src="file:///tmp/a.png"` with `baseDir` set
- **THEN** the existing relative file passes and the missing path or `file://` URL produces a failing issue

#### Scenario: Base64 allowed only with explicit opt-in

- **WHEN** a page contains `<img src="data:image/png;base64,AAAA">`
- **THEN** validation fails by default and passes `src` checking only when `allowBase64: true` or `--allow-base64` is passed (subject to profile zoom rules)

### Requirement: Image zoom follows static and rich profiles

In `static` profile, `<script>` fails and each content `<img>` (no `data-no-zoom`, outside `#hpd-lightbox`) MUST sit in `<a href="<http(s)-or-existing-relative>" target="_blank">`; `data:` fails static zoom. In `rich` profile `<script>` is allowed (inline `on*=` fails), and content `<img>` MUST be in `<main>` with `id="hpd-lightbox"` present when content images exist. `data-no-zoom` skips zoom only.

#### Scenario: Static profile rejects script, unwrapped image, and missing target

- **WHEN** a static page has a `<script>` tag, an unwrapped content `<img>`, an `<a>` image wrapper lacking `target="_blank"`, or a base64 image with `allowBase64: true`
- **THEN** static validation fails with a clear issue for each violation

#### Scenario: Rich profile requires marker and main placement only for content images

- **WHEN** a rich page has a content `<img>` inside `<main>` without `id="hpd-lightbox"`, or places its content `<img>` outside `<main>` while including `id="hpd-lightbox"`
- **THEN** rich validation fails; by contrast a rich page with zero content images (or only `data-no-zoom` images with valid `src`) passes without `#hpd-lightbox`

#### Scenario: Rich page with real snippet passes

- **WHEN** `assets/lightbox-snippet.html` is pasted verbatim immediately before `</body>` after `<main><img src="./evidence/a.png" alt="demo"></main>` and `evidence/a.png` exists
- **THEN** both `validateHtmlPageFile(file, { profile: "rich" })` and CLI `--profile rich` pass with zero issues and exit 0

### Requirement: Readability baseline and validator module API

Validator MUST be read-only, import only `node:fs`, `node:path`, `node:url`, and export `validateHtmlPageText`, `validateHtmlPageFile`, `isNavigableHref`, `findBareIssueKeys`, `NON_ISSUE_KEY_PREFIXES`. It checks `color-scheme: light dark`, `prefers-color-scheme: dark`, non-empty `<main>`, and inline `on*=` per option flags (defaults listed in scenarios).

#### Scenario: Readability and handler options default on

- **WHEN** HTML lacks `color-scheme: light dark` or `prefers-color-scheme: dark`, has an empty `<main>`, or has an `onclick=` attribute
- **THEN** default validation reports those issues and setting `requireTokens: false` or `requireMain: false` disables the corresponding checks

#### Scenario: Programmatic baseDir and file-not-found semantics

- **WHEN** `validateHtmlPageText` validates HTML referencing missing relative images without `baseDir` versus with `baseDir`, and `validateHtmlPageFile` validates a path
- **THEN** `validateHtmlPageText` without `baseDir` skips disk checks while with `baseDir` it reports missing resolved paths; `validateHtmlPageFile` defaults `baseDir` to the HTML file's directory unless `options.baseDir` is explicitly present, and returns `["File not found: ..."]` for a missing HTML file

#### Scenario: requireTargetBlank and allowRelativeImageHref defaults and legacy wrapper flags

- **WHEN** options defaults `{ profile: "static", allowBase64: false, baseDir: undefined, requireTargetBlank: true, allowRelativeImageHref: true, requireMain: true, requireTokens: true }` are active and an http(s) `<a>` lacks `target="_blank"` or `<a>` uses a relative `href`
- **THEN** default options (`requireTargetBlank: true`, `allowRelativeImageHref: true`) reject missing `target` on http(s) links and relative `href` on non-image links while allowing relative `href` on image links; legacy wrappers pass `requireTargetBlank: false` to keep prompt-only `target` on text links or `allowRelativeImageHref: false` to forbid relative links, noting static image zoom still always requires `target="_blank"`

### Requirement: Validator CLI exit codes and output format

CLI `scripts/validate-html-page.mjs` MUST accept `<file.html> [...] [--profile static|rich] [--allow-base64]` (default `profile` `static`) and check local relative files against each HTML file's directory. It MUST print `OK   <file> (<profile>)` on pass and `FAIL <file>:` plus `  - <issue>` lines on failure, exiting 0 on all pass, exiting 1 after checking all files on any validation failure, and exiting 2 with usage on stderr on argument/usage errors.

#### Scenario: Exit 0 on pass and exit 1 after checking all files

- **WHEN** CLI runs on one passing file, or on a list containing both a failing and a passing file
- **THEN** single passing file exits 0 with `OK`; mixed list checks all files, prints `FAIL`/`  - ` for the bad file and `OK` for the good file, and exits 1

#### Scenario: Exit 2 on usage or argument errors

- **WHEN** CLI runs with zero files, an unknown flag, a missing `--profile` value, or `--profile` other than `static` or `rich`
- **THEN** it prints usage to stderr and exits 2

### Requirement: Lightbox snippet markup, ids, and scoped theme tokens

`assets/lightbox-snippet.html` MUST be one paste-verbatim block (`<style>`, `<div id="hpd-lightbox" ...>` markup, `<script>` IIFE) with the top paste comment. Inner ids `hpd-lb-img`, `hpd-lb-cap`, `hpd-lb-zoom`, `hpd-lb-vp`, `hpd-lb-inner` MUST match in HTML/CSS/JS. CSS MUST scope variables under `#hpd-lightbox` with `color-scheme: light dark` and `@media (prefers-color-scheme: dark)` overrides.

#### Scenario: Snippet ids, tokens, and de-identification

- **WHEN** reading `assets/lightbox-snippet.html`
- **THEN** `id="hpd-lightbox"`, all five `hpd-lb-*` inner ids, `<style>`, and `<script>` are present, CSS declares `color-scheme: light dark` and `prefers-color-scheme: dark` under `#hpd-lightbox`, and there are zero `r4-lb` or internal platform identifier strings

#### Scenario: Pasting snippet verbatim satisfies rich validation

- **WHEN** a rich page pastes the snippet verbatim immediately before `</body>` outside `<main>` with content images inside `<main>`
- **THEN** validator detects `id="hpd-lightbox"`, ignores the overlay's dynamically assigned `<img>` src, and reports no snippet-related `src` or inline `on*=` handler errors

### Requirement: Lightbox snippet interaction behavior

Snippet JS MUST use `addEventListener` (no external deps, no inline `on*=`): delegate `main` clicks for `img` skipping `data-no-zoom`, read `img.src`, fit by default (`96vw` / `calc(100vh - 96px)` / `contain`), toggle/step zoom with percentage readout, prev/next and arrow-key wrap-around, `Escape`/backdrop close, restore `body.style.overflow`, `alt`/`figcaption`/index caption, `zoom-in` cursor.

#### Scenario: Delegation, fit/zoom, and navigation behavior

- **WHEN** a user clicks a content `<img>` inside `<main>` in a page with the snippet
- **THEN** the overlay opens showing that `img.src` fitted to the window, clicking the image or zoom controls toggles/steps scale with percentage readout, and prev/next buttons or arrow keys cycle content images with wrap-around while skipping `data-no-zoom` images

#### Scenario: Close and scroll lock behavior

- **WHEN** the lightbox is open and the user presses `Escape`, clicks the backdrop, or clicks Close, after `body.style.overflow` had a prior value
- **THEN** the overlay closes and restores the saved prior `document.body.style.overflow` value

### Requirement: External hosts without frontmatter dependencies degrade honestly

External hosts without `dependencies` MUST locate skill dir via `HTML_PAGE_DISCIPLINE_DIR` → `~/.agents/skills/html-page-discipline` → `~/.claude/skills/html-page-discipline` and validator via `HTML_PAGE_VALIDATOR` → `<dir>/scripts/validate-html-page.mjs` (not cwd-relative `skills/...`). If unavailable, label unvalidated in chat AND HTML, give install command, and never claim validation passed.

#### Scenario: Validator found via lookup order

- **WHEN** an external host locates the validator through `HTML_PAGE_VALIDATOR`, `HTML_PAGE_DISCIPLINE_DIR`, or global skill directories
- **THEN** the host runs `node <validator> <page.html> --profile static|rich` and fixes issues until exit 0 before opening

#### Scenario: Missing validator labels page in chat and HTML with install command

- **WHEN** no validator location exists on an external machine
- **THEN** the host still delivers the page with an explicit unvalidated notice both in chat and in the HTML, includes `npx skills add FuDesign2008/open-skills -g --skill html-page-discipline --yes`, and never claims validation passed

### Requirement: Direct CLI invocation through symlinked skill paths executes main

When either `html-page-discipline`'s validator or `grill-me-html`'s validator wrapper is executed directly with `node <path>` where `<path>` traverses one or more directory or file symlinks (such as `~/.claude/skills/<name>/scripts/...`), the CLI entry point MUST detect direct execution by comparing resolved real paths and MUST run `main()` (printing `OK` or `FAIL` and exiting with code 0, 1, or 2), never exiting `0` silently without output. Importing the module from another script MUST still not trigger `main()`.

#### Scenario: Symlinked validator path prints result and exit code

- **WHEN** an agent runs `node <symlinked-skill-dir>/scripts/validate-html-page.mjs <page.html>` through a symlinked skill directory
- **THEN** the process executes validation and prints `OK` on stdout or `FAIL` on stderr with a non-zero exit code on invalid pages, never exiting 0 with empty stdout
