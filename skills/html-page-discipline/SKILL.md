---
name: html-page-discipline
version: "1.0.0"
user-invocable: false
description: "HTML-native page quality contract for human-facing HTML: verified external reference links, image source priority and click-to-zoom profiles, light/dark CSS tokens, and a read-only validator CLI/module. Load before writing or validating HTML pages in host skills. Triggers: 「HTML 报告规则」「图片点击放大」「链接可点击」「HTML 页面规范」. Do NOT use for converting Markdown reports to HTML, artifact registries, or running browser tests."
---

# HTML Page Discipline

Shared page-quality discipline referenced by HTML-producing hosts via frontmatter `dependencies` and loaded **before** writing human-facing HTML-native pages, then consulted again **after** writing and **before** opening the page in a browser.

## Scope boundary

This discipline applies only to **HTML-native** outputs — deliverables whose own contract is to author an HTML page directly for human reading.

- It provides a page contract, a paste-verbatim lightbox snippet, and a read-only validator. It does not render Markdown into HTML, does not convert Markdown reports into HTML pages, and keeps no artifact registry.
- Markdown-native deliverables keep their own Markdown format under their own skill contracts.
- It validates HTML source structure from Node without a browser; browser rendering or interaction testing belongs to the host's own verification flow.

## Required host workflow

1. **Before writing**: read [reference.md](reference.md) (or apply the Page Contract summary below and read `reference.md` for href resolution details and full validator rules).
2. **Write** the `.html` page following the Page Contract. For `rich` pages, copy [assets/lightbox-snippet.html](assets/lightbox-snippet.html) verbatim.
3. **Validate before browser open** — run from Node:

   ```bash
   node <this-skill-dir>/scripts/validate-html-page.mjs <page.html> --profile static
   # or, for script-allowed pages with the lightbox snippet:
   node <this-skill-dir>/scripts/validate-html-page.mjs <page.html> --profile rich
   ```

   `<this-skill-dir>` is the directory containing this skill's `SKILL.md` (for example `skills/html-page-discipline` inside this repo, or `~/.agents/skills/html-page-discipline` / `~/.claude/skills/html-page-discipline` when installed globally). Always resolve the validator path from the skill's installed directory rather than a cwd-relative `skills/...` path.
4. **Fix and re-run until exit 0**, then open the page using the host's own system-browser-open discipline.

Filesystem note: programmatic `validateHtmlPageText(html, options)` skips local file existence checks unless `baseDir` is passed. The CLI and `validateHtmlPageFile(filePath, options)` always check local relative image/link files against the HTML file's directory.

## Page Contract

1. **External references (hyperlinks)**
   - Render cited Jira issues, GitLab merge requests (`!<iid>` or MR URLs), GitHub issues/PRs, and doc/Figma URLs in visible body text as `<a href="<resolved-url>" target="_blank" rel="noopener noreferrer">original identifier</a>`.
   - Keep the original key as anchor text (`ABC-123`, `MR !42`, `!42`), never generic labels like "click here".
   - Resolve `href` only from verified sources, in priority order: (a) full URL already in session or tool output; (b) verified base URL — Jira base derived by stripping `/browse/<KEY>` from a known session Jira URL (preserving context paths such as `/jira`) or read from configured Jira CLI config, GitLab base derived from `git remote get-url origin` (scp/SSH and HTTPS forms, handling nested groups; SSH transport ports are replaced by the HTTPS web origin), or GitHub `https://<host>/<owner>/<repo>/issues/<n>` / `/pull/<n>` from the remote; (c) read-only CLI/API lookup for the canonical URL. Never guess domains.
   - When no trustworthy URL resolves after those steps, render `<span class="unlinked-ref">ABC-123</span>` with the exact token `unlinked-ref` in `class`. Tokens inside `<code>` or `<pre>` stay verbatim without anchors. Bare `!<digits>` is linked whenever an MR base URL resolves (a prompt rule, not a regex gate, since `!123` also appears in shell syntax).
   - Every `<a>` carries a real, non-empty `href` attribute using `http://`, `https://`, or `file://` — relative local file `href` is accepted only on `<a>` tags wrapping an `<img>` (and must exist on disk). Placeholder `href="#..."`, empty `href`, `data-href`, or `xlink:href` fail validation. External `http(s)` anchors always carry `target="_blank"` and `rel="noopener noreferrer"`.

2. **Image source priority**
   - Priority order: **relative local path** (`./evidence/shot-1.png` relative to the HTML file's directory) **> stable `https://` image URL > `data:image/...;base64,...` as last resort**.
   - Save local screenshots to disk first (for example in an `evidence/` folder alongside the HTML) and reference them with relative paths. Relative `src` values must point to files that exist on disk; never use `<img src="file:///...">`.
   - Base64 `data:` images are disallowed by default. Hosts whose deliverable is distributed as a single standalone HTML file (where the recipient does not receive the sibling `evidence/` directory) pass `--allow-base64` explicitly in their fixed validation command.

3. **Image click-to-zoom profiles**
   - **`static` profile (script-free pages)**: wrap every content `<img>` in `<a href="./evidence/shot-1.png" target="_blank" rel="noopener noreferrer">` where `href` is the relative image path (or an `https://` image URL) so clicking opens the full image in a new tab. Relative `href` targets must exist on disk. `<script>` tags fail in `static` profile.
   - **`rich` profile (script-allowed pages)**: keep content images inside `<main>` and paste [assets/lightbox-snippet.html](assets/lightbox-snippet.html) **verbatim** immediately before `</body>` (outside `<main>`). The snippet binds `main img` via event delegation and shows clicked images in an in-page overlay by reading `img.src` (works for `https://`, relative, and base64 `data:` URLs). `--profile rich` checks that `id="hpd-lightbox"` is present whenever content images exist; pages with no content images do not need the snippet.
   - **Decorative images**: an `<img>` carrying the `data-no-zoom` attribute (or placed inside `#hpd-lightbox`) opts out of the zoom requirement, while its `src` validity rules still apply.

4. **Readability baseline**
   - Inline CSS custom properties declaring `color-scheme: light dark` with a `@media (prefers-color-scheme: dark)` override block (the lightbox snippet also scopes its own light/dark tokens).
   - Non-empty `<main>` wrapping page content, a readable content width (for example `main { max-width: 48rem; margin: 0 auto; }`), and relative anchor text styled distinctly from body text.
   - No inline `on*=` event handlers (`onclick=`, `onload=`, etc.); `rich` scripts attach behavior with `addEventListener`.

## Integrating from external repositories (soft dependency without frontmatter `dependencies`)

External repositories outside this library that cannot declare a hard frontmatter `dependencies` edge integrate as follows:

1. **Locate the skill directory** in this order:
   1. `HTML_PAGE_DISCIPLINE_DIR` environment variable (when set)
   2. `~/.agents/skills/html-page-discipline`
   3. `~/.claude/skills/html-page-discipline`
2. **Locate the validator script**: use `HTML_PAGE_VALIDATOR` environment variable when set; otherwise `<dir>/scripts/validate-html-page.mjs` for the first existing skill directory above. Resolve paths against the installed skill directory (`~/.agents/skills/...` or `~/.claude/skills/...`), never cwd-relative `skills/...` paths alone.
3. **When the validator is available**: run `node <validator> <page.html> --profile static|rich [--allow-base64]` and fix until exit 0 before opening the page.
4. **When the validator is unavailable**: still deliver the HTML page, and label that fact **both in chat and visibly inside the HTML page** (for example a muted banner noting "Public HTML validator was not run on this page"). Include the install command `npx skills add FuDesign2008/open-skills -g --skill html-page-discipline --yes` and never claim validator validation passed.

## Supporting files

- [reference.md](reference.md) — full hyperlink resolution examples, `NON_ISSUE_KEY_PREFIXES`, profile rules, lightbox behavior, validator flags/exit codes, and programmatic API options.
- [assets/lightbox-snippet.html](assets/lightbox-snippet.html) — fixed paste-verbatim lightbox (`<style>` + overlay markup + `<script>` IIFE) for `rich` pages.
- [scripts/validate-html-page.mjs](scripts/validate-html-page.mjs) — zero-dependency read-only CLI and ES module (`validateHtmlPageText`, `validateHtmlPageFile`, `isNavigableHref`, `findBareIssueKeys`, `NON_ISSUE_KEY_PREFIXES`).
