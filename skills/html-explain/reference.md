# HTML Explain — Reference

## Five-section page template

Write a new page in the user's language. English headings below are examples because this skill is written in English.

1. **What changed** — concise summary of the delta (MR/PR/diff/local).
2. **Why it matters** — intent or problem the change addresses.
3. **Key files / areas** — the important paths or modules, with evidence pointers.
4. **Risks / follow-ups** — what to watch, unknowns, or leftover work.
5. **How to verify** — concrete checks the reader can run or observe.

Always include a **title** and a **one-sentence summary** under the title before the five sections.

Sample placeholder MR URL (deid-safe):

`https://example.com/group/project/-/merge_requests/123`

## External references and images (static profile)

Canonical rules live in `html-page-discipline` (`html-page-discipline/reference.md` → External reference hyperlinks, Image source priority, Image click-to-zoom profiles). `html-explain` pages run the **`static` profile** (script-free, zoom via new-tab links).

- **Hyperlinks**: cite MRs, issues, and docs as `<a href="<verified-url>" target="_blank" rel="noopener noreferrer">original identifier</a>`, for example:

  ```html
  <a href="https://example.com/group/project/-/merge_requests/123" target="_blank" rel="noopener noreferrer">MR !123</a>
  <a href="https://jira.example.com/browse/ABC-123" target="_blank" rel="noopener noreferrer">ABC-123</a>
  ```

  Resolve `href` only from verified URLs, session bases, `git remote get-url origin`, or read-only lookup (never guess domains); use `<span class="unlinked-ref">ABC-123</span>` when unresolved. Every `<a>` carries a real non-empty `href` (`http(s)://` or `file://`); `href="#"` placeholders fail validation.
- **Images**: save screenshots under `.html-explain/evidence/` so a page at `.html-explain/<slug>.html` references them relatively as `./evidence/<name>.png`. Wrap each content `<img>` in `<a href="./evidence/<name>.png" target="_blank" rel="noopener noreferrer">` so clicking opens the full image in a new tab. Use relative paths (`./evidence/...`) or stable `https://` URLs for `src`, never `file:///...` and no base64 `data:` images by default. Decorative images may carry `data-no-zoom` to skip zoom wrapping while keeping valid `src`.
- **Validator command before browser open** (`<skill-dir>` is the installed `html-page-discipline` skill directory — for example `<this-skill-dir>/../html-page-discipline` resolved from `html-explain`'s own skill directory, `~/.agents/skills/html-page-discipline`, or `~/.claude/skills/html-page-discipline`, not a cwd-relative `skills/...` path alone):

  ```bash
  node <skill-dir>/scripts/validate-html-page.mjs .html-explain/<topic-slug>-<local-YYYYMMDD-HHmm>.html --profile static
  ```

  Exit code 0 (`OK   <file> (static)`) is required before opening; fix any `FAIL` issues and re-run until it passes.

## Escalation decision table

| Subject | Path |
|---------|------|
| User wants HTML for what an MR/PR/diff/local change did | Default lightweight five-section page |
| Ask is mainly a concept / mechanism / protocol shape | Optionally load `explain-clearly` (form = HTML); this skill opens + closes |
| Hands-on tutorial | Route to `teach` — stop |
| Design-doc rewrite into review doc | Route to `tech-review-doc` — stop |

## Color scheme

The reference shell sets `color-scheme: light dark` and defines CSS custom properties (`--bg`, `--fg`, `--muted`, `--surface`, `--border`, `--code-bg`). Light values are the defaults; `@media (prefers-color-scheme: dark)` overrides only those tokens. Component rules use `var(--*)` so the page stays readable under the OS preference. When extending styles, reuse those tokens.

## Output naming

`.html-explain/<topic-slug>-<local-YYYYMMDD-HHmm>.html`

Example: `.html-explain/fix-login-timeout-20261127-1021.html`
