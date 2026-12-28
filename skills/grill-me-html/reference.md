# Grill Me HTML — Reference

## Dependency install table

In-repo dependencies (`system-browser-open-discipline`, `explain-clearly`, `html-explain`, `html-page-discipline`) are installed transitively by `node scripts/install-skills.mjs --skill grill-me-html`. `grilling` is an external companion skill and is not vendored in this repository.

| Missing skill | Install |
|---------------|---------|
| `grilling` | Install the companion skill (Matt Pocock skills pack): `npx skills add mattpocock/skills --skill grilling` (or `--with-mattpocock`) |
| `system-browser-open-discipline` | `npx skills add FuDesign2008/open-skills -g --skill system-browser-open-discipline --yes` |
| `explain-clearly` | `npx skills add FuDesign2008/open-skills -g --skill explain-clearly --yes` |
| `html-explain` | `npx skills add FuDesign2008/open-skills -g --skill html-explain --yes` |
| `html-page-discipline` | `npx skills add FuDesign2008/open-skills -g --skill html-page-discipline --yes` (also installed in-transit with `grill-me-html` because it is a declared frontmatter dependency) |

`scripts/validate-html-page.mjs` in this skill is a thin wrapper that imports `../../html-page-discipline/scripts/validate-html-page.mjs` relative to its own module file. Both the repo layout (`skills/grill-me-html/scripts/` and `skills/html-page-discipline/scripts/`) and sibling global installs (`~/.agents/skills/<name>/` or `~/.claude/skills/<name>/`) resolve correctly.

## Round page outline

Write the page in the user's language. English headings below are examples.

1. **Title + one-sentence subject** — the round's topic in one sentence under the title.
2. **Design-tree context** — settled decisions summary; where this round sits in the tree; for each question, which downstream questions each answer unlocks.
3. **Frontier questions** — one block per question:
   - **Question** — number and restated question.
   - **Why it matters** — the consequence of getting this wrong.
   - **Options** — comparison table with option, meaning, and trade-off.
   - **Diagram** — only when the subject has a shape (role handoff, topology, flow); omit when there is no shape.
   - **Recommendation** — the recommended answer and its consequence.
   - **Unlocks** — downstream questions unlocked by each answer.
4. **Round footer** — round timestamp / page path.

Keep the page static: no scripts and no interactive answer controls. Validate with:

```bash
node <skill-dir>/scripts/validate-html-page.mjs --mode round <path>
```

`<skill-dir>` is the directory containing `grill-me-html`'s `SKILL.md` (for example `<repo>/skills/grill-me-html` inside this repo or `~/.agents/skills/grill-me-html` when installed globally).

## UI-issue page outline

1. **Issue statement** — what is wrong, with the original screenshot.
2. **Component / code location** — entry path and files/lines.
3. **Reproduction path and environment** — steps, theme, viewport, build or version when known.
4. **Evidence** — measurements and annotated screenshots; mark unverified items as "not reproduced on real device" when only static analysis was possible.
5. **Root-cause analysis** — include the calculation or proof where relevant.
6. **Candidate fixes and recommendation** — option comparison table and recommendation.
7. **Open questions** — what needs the user's confirmation.

Validate with `node <skill-dir>/scripts/validate-html-page.mjs --mode ui <path>`.

## External reference hyperlinks

Applies to every page mode (round, on-demand single-question, and UI-issue). Plain-text issue keys or MR numbers force the reader to copy-paste into a search bar; make them one-click jumps instead.

**Canonical rules**: see `html-page-discipline` (`html-page-discipline/reference.md` → External reference hyperlinks, covering full href resolution priority, SSH/SCP port and context-path handling, `NON_ISSUE_KEY_PREFIXES`, and exact `unlinked-ref` token semantics). `grill-me-html` applies the same core contract and its validator enforces the shared hyperlink checks below.

### Local summary

```html
<a href="https://jira.example.com/browse/ABC-123" target="_blank" rel="noopener noreferrer">ABC-123</a>
<a href="https://git.example.com/group/my-project/-/merge_requests/42" target="_blank" rel="noopener noreferrer">MR !42</a>
```

- **Link text**: keep the original issue key or MR identifier (`ABC-123`, `MR !42`, `!42`); avoid generic labels like "click here".
- **Resolution order** (`href` verified only, never guessed): (1) full URL already in conversation/tool output; (2) Jira base from known `/browse/<KEY>` URL (strip trailing `/browse/<KEY>` preserving context path) or Jira CLI config, or GitLab/GitHub web base from `git remote get-url origin`; (3) read-only CLI/API lookup for canonical URL.
- **Fallback**: `<span class="unlinked-ref">ABC-123</span>` when no trustworthy URL resolves; tokens inside `<code>`/`<pre>` stay verbatim.

### Validator rules enforced by `grill-me-html/scripts/validate-html-page.mjs`

`validate-html-page.mjs` wraps `html-page-discipline`'s `validateHtmlPageText` with `profile: "static"`, `requireTargetBlank: false`, `allowRelativeImageHref: true`, `requireMain: true`, `requireTokens: true` (plus `baseDir` = HTML file directory in `validateHtmlFile` and the CLI). It checks:

1. **Static HTML & readability**: no `<script>` open tags, no inline `on*=` event handlers, `color-scheme: light dark`, `prefers-color-scheme: dark` overrides, and non-empty `<main>`. `--mode round` additionally requires `id="design-tree-context"`; `--mode ui` omits that section requirement.
2. **Anchor `href` check**: every `<a>` must carry a real `href` attribute (not `data-href` or `xlink:href`) that is `http://`, `https://` (with a host), or `file://` — except `<a>` tags wrapping an `<img>` may also use a relative image path `href` (`allowRelativeImageHref: true`), whose target must exist on disk when `baseDir` is known. Missing, empty, `#fragment` placeholder, or non-web-scheme values fail validation. In this legacy wrapper, non-image `<a>` `target="_blank"` remains a prompt rule (`requireTargetBlank: false`), whereas image-zoom `<a>` wrappers always require `target="_blank"` via the static profile check.
3. **Bare issue-key check**: visible body text (outside `<a>`, `<code>`, `<pre>`, `<head>`, `<style>`, HTML comments, and elements whose `class` list contains the exact token `unlinked-ref`) is scanned for `\b[A-Z][A-Z0-9]{1,}-\d+\b`. Matches whose prefix is in `NON_ISSUE_KEY_PREFIXES` (`UTF`, `HTTP`, `SHA`, etc.) pass — so `UTF-8`, `HTTP-2`, `SHA-256` never fail. Any other unlinked match fails in one combined issue listing offending tokens.
4. **No bare `!<digits>` regex gate**: `!42` also appears in shell syntax, so bare `!<digits>` is a strong prompt rule (link it whenever a GitLab MR base URL resolves) rather than a validator regex failure.

Before writing a round or UI page, scan the drafted body for issue keys and MR tokens; fix any validator failure by linking to the resolved URL (preferred) or wrapping in `unlinked-ref` only when no URL could be resolved.

## Static image zoom and source priority

`grill-me-html` pages are `static` profile pages (no scripts, so no in-page lightbox overlay):

- **Source priority**: relative local path first (`./evidence/shot-1.png` relative to the HTML file), then stable `https://` image URL. Save local screenshots to disk before referencing them. Base64 `data:` images are disallowed by default in this wrapper (`allowBase64: false`), and `<img src="file:///...">` always fails.
- **Clickable image wrap**: wrap every content `<img>` (without `data-no-zoom`) in `<a href="<relative-image-path-or-https-url>" target="_blank" rel="noopener noreferrer">` so clicking opens the original image in a new browser tab without scripts.
- **When enforced**: the wrapper runs shared static image checks whenever at least one `<img>` appears, in both `--mode round` and `--mode ui` (and in `validateHtmlText` / `validateHtmlFile`). Pages with zero `<img>` are unaffected. Local relative `src` and relative `<a>` image `href` targets are verified on disk when `baseDir` is available (`validateHtmlFile` and CLI always supply it; `validateHtmlText(html)` only checks string structure unless `baseDir` is passed).

## Worked example (public placeholder)

Topic: "Choose a caching strategy for the task list endpoint" for `example.com/my-project`.

A round page could include:

- Q1: Where should the cache live? Options: in-process memory / shared cache service / no cache. Recommendation: shared cache service. Unlocks: Q2 invalidation and Q3 staleness budget.
- An options comparison table, a small flow diagram (client → API → shared cache → database), and the recommendation sentence under the question.

## Color scheme and assets

`assets/round-shell.html` sets `color-scheme: light dark` and defines `--bg`, `--fg`, `--muted`, `--surface`, `--border`, `--code-bg`, `--accent`, `--accent-bg`. Light values are the defaults; `@media (prefers-color-scheme: dark)` overrides only those tokens. Component rules use `var(--*)`.

## Output naming

`.grill-me-html/<topic-slug>-<local-YYYYMMDD-HHmm>.html`

Example: `.grill-me-html/cache-strategy-round-1-20261223-1430.html`
