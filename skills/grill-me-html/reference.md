# Grill Me HTML — Reference

## Dependency install table

In-repo dependencies (`system-browser-open-discipline`, `explain-clearly`, `html-explain`) are installed transitively by `node scripts/install-skills.mjs --skill grill-me-html`. `grilling` is an external companion skill and is not vendored in this repository.

| Missing skill | Install |
|---------------|---------|
| `grilling` | Install the companion skill (Matt Pocock skills pack): `npx skills add mattpocock/skills --skill grilling` (or `--with-mattpocock`) |
| `system-browser-open-discipline` | `npx skills add FuDesign2008/open-skills -g --skill system-browser-open-discipline --yes` |
| `explain-clearly` | `npx skills add FuDesign2008/open-skills -g --skill explain-clearly --yes` |
| `html-explain` | `npx skills add FuDesign2008/open-skills -g --skill html-explain --yes` |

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
node skills/grill-me-html/scripts/validate-html-page.mjs --mode round <path>
```

## UI-issue page outline

1. **Issue statement** — what is wrong, with the original screenshot.
2. **Component / code location** — entry path and files/lines.
3. **Reproduction path and environment** — steps, theme, viewport, build or version when known.
4. **Evidence** — measurements and annotated screenshots; mark unverified items as "not reproduced on real device" when only static analysis was possible.
5. **Root-cause analysis** — include the calculation or proof where relevant.
6. **Candidate fixes and recommendation** — option comparison table and recommendation.
7. **Open questions** — what needs the user's confirmation.

Validate with `node skills/grill-me-html/scripts/validate-html-page.mjs --mode ui <path>`.

## External reference hyperlinks

Applies to every page mode (round, on-demand single-question, and UI-issue). Plain-text issue keys or MR numbers force the reader to copy-paste into a search bar; make them one-click jumps instead.

### Anchor format

Render external tracker and document references in visible body text as:

```html
<a href="https://jira.example.com/browse/ABC-123" target="_blank" rel="noopener noreferrer">ABC-123</a>
<a href="https://git.example.com/group/my-project/-/merge_requests/42" target="_blank" rel="noopener noreferrer">MR !42</a>
```

- **Scope**: Jira issues, merge requests (`!<iid>` / MR URLs), GitHub issues and PRs (`owner/repo#123` or full URLs), and cited external doc / design URLs (for example Figma links).
- **Link text**: keep the original issue key or MR identifier (`ABC-123`, `MR !42`, `!42`). Never hide it behind generic labels like "click here" or "link".
- **Always new tab**: include `target="_blank" rel="noopener noreferrer"` so the reader keeps the local HTML page open.
- **Code spans**: tokens inside `<code>` or `<pre>` (for example literal log lines or CLI snippets) stay verbatim and do not need anchors.

### Resolving `href` without guessing domains

Resolve each link target in this priority order:

1. **Full URL already in context** — an issue or MR URL present in the conversation, pasted text, or tool output is used verbatim.
2. **Verified base URL in session or repo**:
   - Jira base URL: take the base by stripping the trailing `/browse/<KEY>` segment from a known Jira issue URL in the session — this keeps both origin and any context path (for example `https://jira.example.com/jira/browse/ABC-123` gives base `https://jira.example.com/jira`) — or read the configured server/base URL from the installed Jira CLI's configuration file when one is configured. Append `/browse/<KEY>` to that base for the issue key.
   - Merge request: derive the GitLab web base from `git remote get-url origin` — for example `git@git.example.com:group/my-project.git` or `https://git.example.com/group/my-project.git` both map to `https://git.example.com/group/my-project`, then append `/-/merge_requests/<iid>`. SSH ports or nested groups keep their host/project path. If the remote host is not a GitLab/MR host or does not match the cited MR, fall back to step 3 rather than assuming.
   - GitHub issue/PR: derive `https://<host>/<owner>/<repo>/issues/<n>` or `/pull/<n>` from the repository remote.
3. **Read-only lookup** — query available read-only tools (issue tracker CLI/API, MR CLI, or repo metadata) for the canonical URL of the cited key/iid.

Never invent a hostname from memory. If steps 1–3 do not yield a trustworthy URL, leave the token as visible plain text inside `<span class="unlinked-ref">ABC-123</span>` so the reader sees the exact ID and the validator knows it was intentionally left unlinked. Use the real resolved URL in every `href` — placeholder anchors such as `href="#"`, `href=""`, or documentation placeholder hosts are only for examples, never for a reader-facing page.

### Validator rules enforced by `validate-html-page.mjs`

`validate-html-page.mjs` checks every generated page (both `--mode round` and `--mode ui`):

1. **Anchor `href` check** — every `<a>` must carry a real `href` attribute (not `data-href` or `xlink:href`) resolving to an `http://`, `https://` (with a host), or `file://` URL. Missing, empty, `#fragment` placeholder, or non-web-scheme values fail validation.
2. **Bare issue-key check** — visible body text (outside `<a>`, `<code>`, `<pre>`, `<head>`, `<style>`, HTML comments, and elements whose `class` list contains the exact token `unlinked-ref`) is scanned for `\b[A-Z][A-Z0-9]{1,}-\d+\b`. Matches whose prefix is in `NON_ISSUE_KEY_PREFIXES` (see `validate-html-page.mjs` for the authoritative set) pass — so `UTF-8`, `HTTP-2`, `SHA-256` never fail. Any other unlinked match fails with the offending token listed.
3. **No bare `!<digits>` regex gate** — `!42` also appears in code or shell syntax, so bare `!<digits>` is a strong prompt rule (link it whenever step 2 derives an MR URL) rather than a validator regex failure.

Before writing a round or UI page, scan the drafted body for issue keys and MR tokens; fix any validator failure by linking to the resolved URL (preferred) or wrapping in `unlinked-ref` only when no URL could be resolved.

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
