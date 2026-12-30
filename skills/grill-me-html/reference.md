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
   - **Diagram** — static or interactive when the subject has a shape; omit when there is no shape.
   - **Recommendation** — the recommended answer and its consequence.
   - **Unlocks** — downstream questions unlocked by each answer.
4. **Round footer** — round timestamp / page path.

Use the static profile by default. Choose rich when switching branches, states, or steps materially improves understanding; keep every question, option, and recommendation readable without using a control. Validate with:

```bash
node <skill-dir>/scripts/validate-html-page.mjs --mode round --profile static <path>
node <skill-dir>/scripts/validate-html-page.mjs --mode round --profile rich <path>
```

`<skill-dir>` is the directory containing `grill-me-html`'s `SKILL.md` (for example `<repo>/skills/grill-me-html` in this repository or `~/.agents/skills/grill-me-html` when installed globally). Omitting `--profile` retains the static default.

## UI-issue page outline

1. **Issue statement** — what is wrong, with the original screenshot.
2. **Component / code location** — entry path and files/lines.
3. **Reproduction path and environment** — steps, theme, viewport, build or version when known.
4. **Evidence** — measurements and annotated screenshots; mark unverified items as "not reproduced on real device" when only static analysis was possible.
5. **Root-cause analysis** — include the calculation or proof where relevant.
6. **Candidate fixes and recommendation** — option comparison table and recommendation.
7. **Open questions** — what needs the user's confirmation.

Choose static or rich using the same presentation rule as round pages. For every page type, answers and open-question replies stay in chat; page controls support exploration rather than answer submission. Round-mode chat replies contain the brief questions, recommendations, and page path.

Validate with:

```bash
node <skill-dir>/scripts/validate-html-page.mjs --mode ui --profile <static|rich> <path>
```

## External reference hyperlinks

Applies to every page mode and presentation profile. Plain-text issue keys or MR numbers force the reader to copy-paste into a search bar; make them one-click jumps instead.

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

The wrapper passes `profile: "static"` by default or the explicitly selected `static` / `rich` profile to the shared validator. It retains `allowBase64: false`, `requireTargetBlank: false`, `allowRelativeImageHref: true`, `requireMain: true`, and `requireTokens: true`; `baseDir` is the HTML file directory for file and CLI validation. `--mode round|ui` controls the required `design-tree-context` section independently of `--profile static|rich`.

1. **Structure & readability**: the static profile rejects `<script>` open tags; both profiles reject inline `on*=` event handlers and require `color-scheme: light dark`, `prefers-color-scheme: dark` overrides, and non-empty `<main>`. `--mode round` additionally requires `id="design-tree-context"`; `--mode ui` omits that section requirement.
2. **Anchor `href` check in both profiles**: every `<a>` must carry a real `href` attribute (not `data-href` or `xlink:href`) that is `http://`, `https://` (with a host), or `file://` — except `<a>` tags wrapping an `<img>` may also use a relative image path `href`, whose target must exist on disk when `baseDir` is known. Missing, empty, `#fragment` placeholder, or non-web-scheme values fail validation. Non-image `<a>` `target="_blank"` remains a prompt rule (`requireTargetBlank: false`), whereas static image-zoom `<a>` wrappers require `target="_blank"` via the static profile check.
3. **Bare issue-key check in both profiles**: visible body text (outside `<a>`, `<code>`, `<pre>`, `<head>`, `<style>`, HTML comments, and elements whose `class` list contains the exact token `unlinked-ref`) is scanned for `\b[A-Z][A-Z0-9]{1,}-\d+\b`. Matches whose prefix is in `NON_ISSUE_KEY_PREFIXES` (`UTF`, `HTTP`, `SHA`, etc.) pass — so `UTF-8`, `HTTP-2`, `SHA-256` never fail. Any other unlinked match fails in one combined issue listing offending tokens.
4. **No bare `!<digits>` regex gate**: `!42` also appears in shell syntax, so bare `!<digits>` is a strong prompt rule (link it whenever a GitLab MR base URL resolves) rather than a validator regex failure.

Before writing a round or UI page, scan the drafted body for issue keys and MR tokens; fix any validator failure by linking to the resolved URL (preferred) or wrapping in `unlinked-ref` only when no URL could be resolved.

## Image rules by presentation profile

### Static profile

- **Source priority**: relative local path first (`./evidence/shot-1.png` relative to the HTML file), then stable `https://` image URL. Save local screenshots to disk before referencing them. Base64 `data:` images and `<img src="file:///...">` fail validation.
- **Clickable image wrap**: wrap every content `<img>` (without `data-no-zoom`) in `<a href="<relative-image-path-or-https-url>" target="_blank" rel="noopener noreferrer">` so clicking opens the original image in a new browser tab without scripts.
- **When enforced**: static image checks run whenever at least one `<img>` appears in either mode. Local relative `src` and relative `<a>` image `href` targets are verified on disk when `baseDir` is available.

### Rich profile

Follow the canonical `html-page-discipline` rich-image rules. Keep content images inside `<main>` and include the shared lightbox markup and behavior from `html-page-discipline/assets/lightbox-snippet.html` when content images are present; the static new-tab anchor is not required in this profile. Relative local files and stable `https://` sources remain preferred, while base64 and `file://` image sources stay disallowed. Pages without content images do not need the lightbox.

## Worked example (public placeholder)

Topic: "Choose a caching strategy for the task list endpoint" for `example.com/my-project`.

A static round page could include:

- Q1: Where should the cache live? Options: in-process memory / shared cache service / no cache. Recommendation: shared cache service. Unlocks: Q2 invalidation and Q3 staleness budget.
- An options comparison table, a small flow diagram (client → API → shared cache → database), and the recommendation sentence under the question.

If the subject instead requires exploring several eviction branches and their downstream states, a rich page can add branch or state controls while retaining the same visible options and recommendations.

## Color scheme and assets

`assets/round-shell.html` sets `color-scheme: light dark` and defines `--bg`, `--fg`, `--muted`, `--surface`, `--border`, `--code-bg`, `--accent`, `--accent-bg`. Light values are the defaults; `@media (prefers-color-scheme: dark)` overrides only those tokens. Component rules use `var(--*)`. It remains a static baseline; rich pages may extend it with display-oriented behavior after the core content is complete.

## Output naming

`.grill-me-html/<topic-slug>-<local-YYYYMMDD-HHmm>.html`

Example: `.grill-me-html/cache-strategy-round-1-20261223-1430.html`
