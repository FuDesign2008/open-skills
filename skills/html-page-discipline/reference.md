# HTML Page Discipline — Reference

Canonical rules for HTML-native pages and the shared validator. Host skills link here instead of copying these tables.

## Profiles at a glance

| Aspect | `static` (default) | `rich` |
|--------|--------------------|--------|
| Intended pages | Script-free reading pages (static explanations, round pages, read-only summaries) | Pages allowed to run inline JavaScript and needing in-page image zoom |
| `<script>` tags | Fail validation | Allowed (still zero inline `on*=` handlers) |
| Image zoom requirement | Every content `<img>` wrapped in `<a href="..." target="_blank" rel="noopener noreferrer">` pointing to an `http(s)` URL or relative file | Content `<img>` inside `<main>` + verbatim lightbox snippet before `</body>` (when content images exist) |
| Base64 `data:` `src` | Disallowed by default; also cannot be `<a>` zoom target | Disallowed by default; allowed with `allowBase64` / `--allow-base64` and works with the lightbox |

## External reference hyperlinks

Applies to every HTML-native page mode. Cited Jira issues, GitLab merge requests (`!<iid>` or MR URLs), GitHub issues/PRs, and doc/Figma URLs belong in visible body text as real links so readers do not have to copy-paste IDs.

### Anchor format

```html
<a href="https://jira.example.com/jira/browse/ABC-123" target="_blank" rel="noopener noreferrer">ABC-123</a>
<a href="https://git.example.com/group/sub/my-project/-/merge_requests/42" target="_blank" rel="noopener noreferrer">MR !42</a>
```

- **Scope**: Jira issue keys, GitLab MR identifiers (`!42`, `MR !42`, MR URLs), GitHub issues/PRs (`owner/repo#123`, `issues/123`, `pull/45`), and cited external documentation or Figma design URLs.
- **Link text**: keep the original identifier (`ABC-123`, `MR !42`, `!42`, or a descriptive doc title for doc URLs). Avoid generic labels like "click here" or "link" for tracker references.
- **New tab**: external `http(s)` anchors include `target="_blank"` and `rel="noopener noreferrer"`.
- **Real `href` attribute**: every `<a>` has `href="..."` parsed as an HTML attribute — never `data-href`, `xlink:href`, `href="#"`, `href="#section"`, `href=""`, or `href="javascript:..."`. Valid `href` schemes are `http://`, `https://` (with a hostname), and `file://` (with a non-root path). The single exception is a relative file path `href` on an `<a>` that wraps an `<img>` (the static image zoom link).
- **Code spans**: tokens inside `<code>` or `<pre>` (log excerpts, CLI flags, code snippets) stay verbatim without anchors and are exempt from the bare-key scan.

### Resolving `href` from verified sources only

Resolve each link target in this exact priority order:

| Priority | Source | Rule |
|----------|--------|------|
| 1 | Full URL already in context | A complete issue/MR/PR/doc URL already present in the conversation, user prompt, or tool output is used verbatim |
| 2 | Verified base URL from session or repo | Jira: strip the trailing `/browse/<KEY>` segment from a known Jira issue URL in session (preserving context path) or read the configured server/base URL from Jira CLI config. GitLab MR: derive web base from `git remote get-url origin` and append `/-/merge_requests/<iid>`. GitHub issue/PR: derive `https://<host>/<owner>/<repo>/issues/<n>` or `/pull/<n>` from the repo remote |
| 3 | Read-only lookup | Query available read-only tools (issue tracker CLI/API, MR/PR CLI, or repo metadata) for the canonical URL of the cited key/iid |

When steps 1–3 yield no trustworthy URL, render `<span class="unlinked-ref">ABC-123</span>` in visible body text. Keep placeholder domains (`example.com` etc.) in documentation examples only, never on reader-facing guessed links.

#### Worked resolution examples (public placeholders only)

1. **Jira context path preserved**
   - Known URL in session: `https://jira.example.com/jira/browse/OLD-7`
   - Strip trailing `/browse/OLD-7` → Jira base `https://jira.example.com/jira`
   - Cited key `ABC-123` → `https://jira.example.com/jira/browse/ABC-123` (the `/jira` context path is retained, not dropped).
   - Plain root Jira URL `https://jira.example.com/browse/OLD-7` → base `https://jira.example.com` → `https://jira.example.com/browse/ABC-123`.
2. **GitLab MR from SCP/SSH remote with nested groups**
   - `git remote get-url origin` → `git@git.example.com:group/sub/my-project.git`
   - Strip `git@<host>:` SCP prefix and `.git` suffix, split host from path → host `git.example.com`, project path `group/sub/my-project` (nested groups `group/sub` preserved verbatim).
   - MR base `https://git.example.com/group/sub/my-project` → `!42` resolves to `https://git.example.com/group/sub/my-project/-/merge_requests/42`.
3. **GitLab MR from SSH URL with explicit SSH port**
   - Remote: `ssh://git@git.example.com:2222/group/sub/my-project.git`
   - The port `2222` is an SSH transport port, not the HTTPS web port. Map to the HTTPS web origin `https://git.example.com`, keep project path `group/sub/my-project` → `https://git.example.com/group/sub/my-project/-/merge_requests/42`.
   - By contrast, an HTTPS remote `https://git.example.com:8443/group/sub/my-project.git` keeps its explicit HTTPS port `:8443` → `https://git.example.com:8443/group/sub/my-project/-/merge_requests/42`.
4. **GitHub issue or PR from remote**
   - Remote: `git@git.example.com:owner/repo.git` (or `https://git.example.com/owner/repo.git`)
   - Issue `#12` / `owner/repo#12` → `https://git.example.com/owner/repo/issues/12`
   - PR `#34` → `https://git.example.com/owner/repo/pull/34`
5. **Unresolvable reference**
   - Cited `ABC-123` where no session URL, verified Jira base, matching remote, or read-only lookup provides a URL → `<span class="unlinked-ref">ABC-123</span>`.

If a remote host clearly belongs to a different forge or project than the cited MR (for example an unrelated mirror), fall back to read-only lookup or `unlinked-ref` rather than assuming the remote is the MR's project.

### `unlinked-ref` exact class-token semantics

The validator exempts visible text inside an element when its `class` attribute's whitespace-separated token list contains the exact token `unlinked-ref`:

- Passes: `<span class="unlinked-ref">ABC-123</span>`, `<span class=unlinked-ref>ABC-1</span>`, `<span class="muted unlinked-ref">ABC-2</span>`, and nested descendants such as `<span class="unlinked-ref"><strong>ABC-3</strong> DEF-4</span>`.
- Fails (still scanned for bare keys): `data-class="unlinked-ref"`, `class="not-unlinked-ref"`, `class="unlinked-ref-extra"`.

### Bare issue-key scan and `NON_ISSUE_KEY_PREFIXES`

`findBareIssueKeys(html)` scans visible body text tokens with `/\b([A-Z][A-Z0-9]{1,})-(\d+)\b/g` after removing:

- HTML comments and declarations (`<!-- ... -->`, `<!DOCTYPE ...>`)
- `<a>` contents (including implicit close of an open `<a>` when a second `<a>` starts)
- `<code>`, `<pre>`, `<head>`, `<style>` elements
- Elements with exact class token `unlinked-ref` (and their descendants)
- `<script>` and `<style>` raw-text bodies (the linear tokenizer treats `<style>`/`<script>` contents as raw text, never as markup or visible keys)
- Attribute values (only text nodes are scanned)

Matches whose prefix is in `NON_ISSUE_KEY_PREFIXES` are allowlisted as common technical tokens rather than issue keys:

`UTF`, `HTTP`, `HTTPS`, `SHA`, `MD`, `ISO`, `RFC`, `TLS`, `SSL`, `ASCII`, `ECMA`, `IEEE`, `GB`, `GBT`, `IP`, `TCP`, `UDP`, `SSH`, `ES`, `USB`, `PCI`, `HDMI`

So `UTF-8`, `HTTP-2`, `SHA-256`, `ISO-8601` pass while `ABC-123` or `PROJ-42` fails. Each bare issue-like key produces one finding per unique token, reported in a single issue message.

### Bare `!<digits>` is a prompt rule, not a regex gate

Link `!42` (or `MR !42`) to `<base>/-/merge_requests/42` whenever a GitLab MR base URL resolves. The validator deliberately does **not** regex-fail bare `!<digits>` because `!42` frequently appears in shell syntax (`bash` history expansion, `!important` adjacency, negated patterns). This is a prompt-level obligation on the host writer.

## Image source priority

| Priority | `src` form | When to use | Validator enforcement |
|----------|-----------|-------------|----------------------|
| 1 (preferred) | Relative local path, e.g. `./evidence/shot-1.png` | Default for local screenshots and captured evidence: save the file next to the HTML (in an `evidence/` folder or sibling path) first | Relative `src` must resolve to an existing file on disk when `baseDir` is known (CLI and `validateHtmlPageFile` always pass `baseDir`). Query/hash suffixes are stripped and percent-encoding decoded before the disk check |
| 2 | Stable `https://` image URL | Remote screenshot, asset, or figure already hosted at a durable URL | Accepted as `src` without local disk check |
| 3 (last resort) | `data:image/...;base64,...` | Only when the HTML is distributed as one standalone `.html` file without its sibling directory (recipient receives only the file) | Fails unless `allowBase64: true` (API) or `--allow-base64` (CLI). In `static` profile it also fails zoom even with `allowBase64`, because `<a href>` to a `data:` URL is blocked by browsers |

- **Never `file://` in `src`**: `<img src="file:///...">` fails in every profile and option combination. Convert local captures to relative paths under the HTML's directory.
- **`data-no-zoom` opt-out**: decorative `<img data-no-zoom ...>` elements skip zoom wrapping/placement checks, but their `src` still must be non-empty, non-`file:`, non-`data:` (unless `allowBase64`), and exist on disk when relative.

## Image click-to-zoom profiles

### `static` profile (script-free)

Every content `<img>` is wrapped directly or indirectly inside one `<a>` whose `href` is the full-size image target (relative path or `http(s)` URL — not `file://` or `data:`) and whose `target` is `_blank` (case-insensitive). The local `href` target file must exist on disk when `baseDir` is known.

Minimal valid `static` page (assuming `evidence/shot-1.png` exists next to the HTML file):

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>UI evidence</title>
  <style>
    :root { color-scheme: light dark; --bg: #fff; --fg: #1a1a1a; }
    @media (prefers-color-scheme: dark) { :root { --bg: #111; --fg: #eee; } }
    body { background: var(--bg); color: var(--fg); }
    main { max-width: 48rem; margin: 0 auto; }
    img { max-width: 100%; }
  </style>
</head>
<body>
  <main>
    <p>Evidence for <a href="https://jira.example.com/browse/ABC-123" target="_blank" rel="noopener noreferrer">ABC-123</a>:</p>
    <a href="./evidence/shot-1.png" target="_blank" rel="noopener noreferrer">
      <img src="./evidence/shot-1.png" alt="Screenshot of the dialog">
    </a>
  </main>
</body>
</html>
```

### `rich` profile (script-allowed)

Keep all content `<img>` elements inside `<main>` and outside `#hpd-lightbox`, and paste `assets/lightbox-snippet.html` verbatim right before `</body>` (after `</main>`).

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Interactive evidence</title>
  <style>
    :root { color-scheme: light dark; --bg: #fff; --fg: #1a1a1a; }
    @media (prefers-color-scheme: dark) { :root { --bg: #111; --fg: #eee; } }
    main { max-width: 48rem; margin: 0 auto; }
    main img { max-width: 100%; }
  </style>
</head>
<body>
  <main>
    <p>Issue <a href="https://jira.example.com/browse/ABC-123" target="_blank" rel="noopener noreferrer">ABC-123</a> before fix:</p>
    <img src="./evidence/shot-1.png" alt="Dialog before fix">
  </main>
  <!-- Paste the entire verbatim contents of assets/lightbox-snippet.html here (its <style>, #hpd-lightbox markup, and <script> IIFE). -->
</body>
</html>
```

`--profile rich` checks for `id="hpd-lightbox"` and `<main>` placement only when at least one content `<img>` exists; pages without content images pass without the snippet. The overlay's own `<img id="hpd-lb-img">` inside `#hpd-lightbox` has no static `src` and is ignored by validator image checks because its `src` is assigned dynamically on open.

## Lightbox snippet usage and behavior

Source: `assets/lightbox-snippet.html`. Paste the file's entire contents verbatim immediately before `</body>` (outside `<main>`):

- Do not wrap it in another `<script>` tag, do not move `#hpd-lightbox` inside `<main>`, and do not rename its `hpd-*` ids — the `<script>` IIFE looks them up by exact id (`hpd-lightbox`, `hpd-lb-img`, `hpd-lb-cap`, `hpd-lb-zoom`, `hpd-lb-vp`, `hpd-lb-inner`).
- Keep content images inside `<main>` so both the validator and the snippet's `main img` selector find them. Mark decorative images with `data-no-zoom` to exclude them from binding and prev/next order.

Behavior provided by the snippet:

- **Binding**: event delegation on the `main` element for `IMG` click targets (skipping `img.hasAttribute('data-no-zoom')`); navigation list is `Array.from(document.querySelectorAll('main img')).filter(i => !i.hasAttribute('data-no-zoom'))`. Because it reads `img.src` (the resolved DOM `src` property), relative, `https://`, and base64 `data:` images all work.
- **Fit by default**: `maxWidth: 96vw`, `maxHeight: calc(100vh - 96px)`, `object-fit: contain`, `width: auto`, zoom readout shows `Fit`.
- **Toggle zoom**: clicking the preview image toggles between fit and zoomed view (initial zoom scale `1.6`, i.e. 160% of measured fit width). Clicking the image again returns to fit.
- **Zoom controls**: `Zoom in` / `Zoom out` buttons and `+` / `=` / `-` keys step scale by `1.25x` within `[0.4, 5]`; from fit view, `Zoom in` enters 160% zoom. Percentage readout updates (`160%`, etc.).
- **Prev / Next**: `Prev` and `Next` buttons and `ArrowLeft` / `ArrowRight` keys cycle through content images with wrap-around navigation.
- **Close**: `Escape` key, the `Close (Esc)` button, or clicking the backdrop/viewport (`#hpd-lightbox`, `#hpd-lb-vp`, `#hpd-lb-inner`) closes the overlay. Clicking the preview image itself toggles zoom rather than closing (`stopPropagation`).
- **Scroll lock**: opening saves `document.body.style.overflow` into a local variable and sets it to `hidden`; closing restores the saved previous value.
- **Caption**: uses `img.alt` first, then a parent `<figure>`'s `<figcaption>` text, then `Image <n> of <total>`.
- **Cursor and hint**: content images get `cursor: zoom-in` (inline style and CSS rule `main img:not([data-no-zoom])`) and a tooltip `title` hint; overlay image cursor switches `zoom-in` / `zoom-out` by mode.
- **Self-contained theme**: `<style>` is scoped to `#hpd-lightbox` custom properties (`--hpd-lb-*`), sets `color-scheme: light dark` on `#hpd-lightbox`, and overrides those variables under `@media (prefers-color-scheme: dark)` so the overlay bar stays legible regardless of host page CSS.
- **Localized labels**: on load the script reads `<html lang>` — `zh*` pages get Chinese toolbar labels, captions, and click hints; other pages get English labels.
- **No inline handlers**: all listeners use `addEventListener` inside an IIFE with zero external dependencies.

## Validator CLI

Entry point: `scripts/validate-html-page.mjs` (in this skill's directory). Zero external dependencies — imports only `node:fs`, `node:path`, and `node:url`. Read-only: never writes or modifies files.

```bash
node <this-skill-dir>/scripts/validate-html-page.mjs <file.html> [...] [--profile static|rich] [--allow-base64]
```

| Flag / arg | Default | Meaning |
|-----------|---------|---------|
| `<file.html> [...]` | (required, at least one) | One or more HTML file paths; each is resolved with `path.resolve` and checked against its own directory |
| `--profile static\|rich` | `static` | Selects image zoom profile and whether `<script>` tags are permitted (`static` rejects `<script>`) |
| `--allow-base64` | off | Permits `data:` image `src` values (intended for single-file standalone distribution in `rich` pages) |

### Exit codes and output

| Exit code | Condition | Output |
|-----------|-----------|--------|
| `0` | Every input file passes all checks | `OK   <file> (<profile>)` per file on stdout (e.g. `OK   report.html (static)`) |
| `1` | One or more files fail validation (including a non-existent HTML input path, reported as `File not found: ...`) | `FAIL <file>:` followed by `  - <issue>` lines on stderr; all files are checked before exiting 1 |
| `2` | Usage / argument error: no `<file.html>` given, unknown flag, or missing/invalid `--profile` value (anything other than `static` or `rich`) | Usage line printed to stderr |

Common validation messages (stable prefixes):

- `Anchor tags must have a non-empty http(s):// or file:// href attribute (no data-href, empty, or #fragment placeholders): ...`
- `External http(s) anchor(s) must use target="_blank": ...` (when `requireTargetBlank` is true)
- `Unlinked issue-like reference(s) in body text: ABC-123, ... (wrap in <a href="..."> or <span class="unlinked-ref"> when no URL can be resolved)`
- `Contains <script> tag; profile "static" requires script-free HTML ...`
- `Contains inline on* event handler; ...`
- `Missing 'color-scheme: light dark' declaration`, `Missing '@media (prefers-color-scheme: dark)' token overrides`, `Missing non-empty <main> element`
- `Image src file does not exist: <resolved-path>`, `Image link href target file does not exist: <resolved-path>`, `Local img must use relative path, not file:// URL: ...`
- Static zoom messages (`Static profile content image must be wrapped in <a ... target="_blank" ...>`, `Static profile image link must have target="_blank": ...`)
- Rich zoom messages (`Rich profile content image must be inside <main> ...`, `Rich profile page with content images requires the lightbox snippet (id="hpd-lightbox") ...`)

## Programmatic API (ES module)

Import from `<this-skill-dir>/scripts/validate-html-page.mjs`:

```js
import {
  NON_ISSUE_KEY_PREFIXES,
  isNavigableHref,
  findBareIssueKeys,
  validateHtmlPageText,
  validateHtmlPageFile,
} from "./scripts/validate-html-page.mjs";
```

| Export | Signature | Return type | Notes |
|--------|-----------|-------------|-------|
| `validateHtmlPageText` | `validateHtmlPageText(html, options = {})` | `string[]` | Returns issue strings (`[]` when valid). Local relative file existence is **not** checked unless `options.baseDir` is provided |
| `validateHtmlPageFile` | `validateHtmlPageFile(filePath, options = {})` | `string[]` | Reads UTF-8 file and validates with `baseDir = path.dirname(path.resolve(filePath))` unless `options` explicitly contains its own `baseDir` property (passing `{ baseDir: undefined }` explicitly skips disk checks). Returns `["File not found: " + filePath]` when file does not exist |
| `isNavigableHref` | `isNavigableHref(href)` | `boolean` | `true` for trimmed `http(s)://` URLs with a hostname and `file://` URLs with a non-root pathname; `false` for `#...`, `javascript:`, `ftp:`, empty, non-strings, or malformed URLs |
| `findBareIssueKeys` | `findBareIssueKeys(html)` | `string[]` | Unique bare issue-like keys in visible non-exempt text (allowlist applied), in first-seen order. Linear-time tokenizer; safe on malformed quotes or many unclosed tags |
| `NON_ISSUE_KEY_PREFIXES` | `Set<string>` | `Set` | All allowlisted non-issue prefixes listed above |

### `options` defaults and legacy wrapper flags

| Option | Default | Behavior |
|--------|---------|----------|
| `profile` | `"static"` | `"static"` rejects `<script>` and enforces `<a target="_blank">` image zoom; `"rich"` allows `<script>` and enforces `<main>` + `#hpd-lightbox` lightbox rules |
| `allowBase64` | `false` | Set `true` to allow `data:` image `src` (still blocked as a `static` zoom target) |
| `baseDir` | `undefined` | Base directory for resolving relative `src` and relative image `href` disk-existence checks; skipped when undefined. Checked targets must be existing regular files (directories, query-only, and fragment-only values fail) |
| `requireTargetBlank` | `true` | When `true`, every `<a>` with an `http(s)://` `href` must have `target="_blank"` (case-insensitive). Legacy wrappers that historically enforced `target="_blank"` only as a writing-prompt rule on text anchors pass `false` so existing pages are not broken; note that `static` image-zoom `<a>` wrappers always require `target="_blank"` regardless of this flag |
| `allowRelativeImageHref` | `true` | When `true`, `<a>` tags wrapping an `<img>` may use a relative path `href` (not `#...`, `data:`, `javascript:`, or any `scheme:` prefix). Non-image `<a>` tags still reject relative `href`. Legacy wrappers that want to forbid relative image links too may pass `false` |
| `requireMain` | `true` | When `true`, requires a `<main>` element containing non-whitespace text or child content. Pass `false` only for partial HTML fragments |
| `requireTokens` | `true` | When `true`, requires `color-scheme: light dark` and `prefers-color-scheme: dark` in CSS. Legacy wrappers that run their own theme checks (or validate bare snippets) may pass `false` |

## Host path conventions

- Inside this repository: `skills/html-page-discipline/scripts/validate-html-page.mjs` — prefer locating it relative to the installed skill directory rather than the shell's current working directory.
- Global skills CLI installs (`~/.agents/skills/html-page-discipline` or `~/.claude/skills/html-page-discipline`): validator lives at `<skill-dir>/scripts/validate-html-page.mjs`.
- Sibling-skill relative resolution from another skill's `scripts/` directory in a flat skills install: `../../html-page-discipline/scripts/validate-html-page.mjs` resolves `.../skills/<host>/scripts/` → `.../skills/html-page-discipline/scripts/`.
