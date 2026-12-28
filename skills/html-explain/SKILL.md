---
name: html-explain
version: "1.1.0"
user-invocable: true
disable-model-invocation: true
dependencies:
  - system-browser-open-discipline
  - html-page-discipline
description: "Lightweight HTML explain for MR/PR/diff/local changes: gather evidence, write a five-section HTML page, open via system browser, return path only in chat. Use when the user wants an HTML explanation of a merge request, pull request, diff, or local change. Triggers — /html-explain, 「用 HTML 解释」「HTML 解释这个 MR」「解释这个合并请求」「看不懂这个改动」 / explain this MR in HTML, HTML explain this diff, explain this merge request. Do NOT use for pure concept/mechanism questions (explain-clearly), hands-on tutorials (teach), or design-doc rewriting (tech-review-doc)."
---

# HTML Explain

> Lightweight HTML explanation of an MR, PR, diff, or local change. Default path stays light: evidence → five-section page → shared HTML validation → system browser → chat path only. Escalation to `explain-clearly` is optional and shape-gated.

## Prerequisite check

At startup, confirm both declared dependencies are available: `system-browser-open-discipline` and `html-page-discipline`. If either is missing, **abort** immediately and tell the user to install them:

```bash
npx skills add FuDesign2008/open-skills -g --skill system-browser-open-discipline --yes
npx skills add FuDesign2008/open-skills -g --skill html-page-discipline --yes
```

Do not open an IDE Simple Browser or in-editor preview as a substitute for system browser open, and do not silently skip the dependency check.

## When to use / route elsewhere

Use this when the user wants an HTML page that explains **what a change did** — merge request, pull request, diff, or local uncommitted/committed change.

Route elsewhere and stop when the request is:

- Pure concept / mechanism / protocol questions ("what is X", "how does X work") with no change-explain intent → `explain-clearly`
- Hands-on tutorial or onboarding → `teach`
- Turning a design doc into a review doc → `tech-review-doc`

## Default pipeline

1. **Gather evidence** for the named subject: MR/PR URL or number, `git diff` / status / log as needed, and the key files touched. Prefer facts from this session over invention.
2. **Write lightweight HTML** using the five-section outline in [reference.md](reference.md). Use `assets/page-shell.html` as a layout reference (title, one-liner, five section placeholders). Inline CSS is fine. Follow the shell's CSS custom properties for colors; when extending styles use those tokens so OS dark/light stays readable; do not place light-only color rules after the dark media block. Keep the page light — no concept step-player rules from `explain-clearly`. Keep the page script-free (`static` profile). Apply the `html-page-discipline` Page Contract (full canonical rules in [html-page-discipline `reference.md`](../html-page-discipline/reference.md)):
   - Cited Jira issues, MRs (`!iid` or MR URLs), GitHub issues/PRs, and doc URLs in visible body text become `<a href="..." target="_blank" rel="noopener noreferrer">original identifier</a>` with the original key (`ABC-123`, `MR !42`) as link text, resolved from verified sources only (full URL in session/tool output → verified Jira base preserving context path or `git remote get-url origin` mapping → read-only lookup); never guess domains. When no URL resolves, use `<span class="unlinked-ref">ABC-123</span>`; `<code>`/`<pre>` tokens stay verbatim. Every `<a>` has a real `href` (`href="#"`, empty `href`, `data-href` fail validation).
   - Local screenshots are saved to disk next to the page (for example `.html-explain/evidence/<topic>-shot-1.png` alongside `.html-explain/<slug>.html`) and referenced by relative path from the HTML file (`./evidence/<topic>-shot-1.png`), wrapped for click-to-zoom in `<a href="./evidence/<topic>-shot-1.png" target="_blank" rel="noopener noreferrer"><img src="./evidence/<topic>-shot-1.png" alt="..."></a>` (static profile). Remote `https://` content images are also wrapped in new-tab `<a>` anchors. Relative `src` must point to an existing file on disk; avoid `file:///...` image URLs and avoid base64 `data:` images (disallowed by default). Decorative `<img data-no-zoom>` elements opt out of zoom wrapping while keeping valid `src`.
3. **Deliver** under the workspace-root directory `.html-explain/`. Create that directory when needed (and `.html-explain/evidence/` when saving local screenshots). Name each file `<topic-slug>-<local-YYYYMMDD-HHmm>.html`. Write a **new** file every time; leave existing files in place. Do **not** edit the workspace gitignore.
4. **Validate before open** by running the shared validator from the installed `html-page-discipline` skill directory with `--profile static`:

   ```bash
   node <html-page-discipline-dir>/scripts/validate-html-page.mjs <page.html> --profile static
   ```

   Locate `<html-page-discipline-dir>` by skill installation paths rather than cwd-relative `skills/...` alone, in this order: `HTML_PAGE_DISCIPLINE_DIR` environment variable when set; sibling directory `<this-skill-dir>/../html-page-discipline` resolved from the directory containing this `SKILL.md` (works in both this repo and flat global installs); `~/.agents/skills/html-page-discipline`; `~/.claude/skills/html-page-discipline`. Fix every reported issue and re-run until exit 0 before opening.
5. **Open** the file for human view by loading and following `system-browser-open-discipline` (thin pointer — do not paste that skill's Iron Law here).
6. **Close out in chat** with the file path only. Do not paste the full HTML body into the chat. If the browser cannot be opened, still give the absolute path and state that open was skipped.

## Escalation rule (the only heavier path)

Escalate **only** when the subject is mainly a concept, mechanism, or protocol **shape** — not when the ask is primarily "what this change did".

When escalating:

1. Optionally load `explain-clearly` with the form **fixed to HTML**.
2. Let that skill produce the concept page (it may write under its own output directory).
3. This skill still **owns** the system-browser open and the chat path closeout.

Do **not** list `explain-clearly` in this skill's frontmatter `dependencies`. See the decision table in [reference.md](reference.md).

## Templates

Page section outline, escalation table, hyperlink/image examples, and sample placeholder URLs: [reference.md](reference.md). Minimal shell: [assets/page-shell.html](assets/page-shell.html).
