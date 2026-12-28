---
name: grill-me-html
version: "1.0.0"
user-invocable: true
disable-model-invocation: true
dependencies:
  - grilling
  - system-browser-open-discipline
  - explain-clearly
  - html-explain
  - html-page-discipline
description: "HTML-first grilling host: wraps grilling to output one static HTML page per round, plus on-demand question or UI-issue HTML pages. Triggers: 「grill-me-html」「HTML 版 grill-me」「用 HTML 拷问我」「用 HTML 展开这个问题」「看不懂这个问题，用 HTML 解释」「UI 问题用 HTML 讲清楚」. Do NOT use for plain grilling, explain-clearly, html-explain, teach, or tech-review-doc."
---

# Grill Me HTML

HTML-first host on top of `grilling`: every round writes one static HTML page and replies in chat with the brief round + page path; also supports on-demand single-question HTML explanation and a generic UI-issue HTML branch.

## Prerequisites & Boundary

Verify frontmatter dependencies (`grilling`, `system-browser-open-discipline`, `explain-clearly`, `html-explain`, `html-page-discipline`); if any is missing, **abort** with the install table in [reference.md](reference.md). `grilling` owns the design-tree protocol (rounds, frontier, numbered questions, recommendations); `html-page-discipline` owns shared HTML page quality rules (links, images, tokens) and the base validator; this host owns static HTML presentation, file output, browser opening, and the UI-issue branch. Never take over plain `grilling` unless HTML is requested.

## Modes

1. **Full HTML-first grilling** (「grill-me-html」「HTML 版 grill-me」「用 HTML 拷问我」):
   - Follow `grilling`'s design-tree protocol unchanged (rounds, frontier, numbered questions, recommended answers; never ask questions with unsettled prerequisites).
   - Every round, write one static HTML page covering all frontier questions to `.grill-me-html/<topic-slug>-<local-YYYYMMDD-HHmm>.html` (new file per round; leave prior files untouched; do not edit `.gitignore`) using [assets/round-shell.html](assets/round-shell.html) and the round outline in [reference.md](reference.md).
   - Validate the generated file with `node <skill-dir>/scripts/validate-html-page.mjs --mode round <path>`, open it via `system-browser-open-discipline`, and reply in chat with only the brief round (each question's number + title, one-line recommendation, and page path). Wait for answers.
2. **On-demand single-question explanation** (「看不懂 Q2」「用 HTML 解释这个问题」「用 HTML 展开 Q2」):
   - Works standalone or inside a plain `grilling` session: write a new static page focused on that question with design-tree context, validate with `node <skill-dir>/scripts/validate-html-page.mjs --mode round <path>` (or `--mode ui` for non-round explanation pages) and open via `system-browser-open-discipline`, return the path in chat, and keep the round waiting.
3. **UI-issue HTML expression** (「这个 UI 问题用 HTML 讲清楚」「用 HTML 表达这个 UI 问题」):
   - Communication page (not an acceptance gate): include real-device screenshots and measurements when available; otherwise analyze from user screenshots/code and mark unverified gaps explicitly as `"not reproduced on real device"` without inventing measurements.
   - Write to `.grill-me-html/` using the UI outline in [reference.md](reference.md), validate with `node <skill-dir>/scripts/validate-html-page.mjs --mode ui <path>`, open via `system-browser-open-discipline`, and return only the path in chat.

`<skill-dir>` in validator commands is the directory containing this `SKILL.md` (for example `<repo>/skills/grill-me-html` in this repository or `~/.agents/skills/grill-me-html` when globally installed). The wrapper resolves `html-page-discipline`'s shared validator relative to itself, so validation works from any working directory.

## Page Contract

- **Static HTML only**: no `<script>`, no inline event handlers, no interactive answer controls (answers stay in chat; represent sequences as numbered lists, not step players).
- **Light/dark tokens**: inline CSS with `color-scheme: light dark` and `@media (prefers-color-scheme: dark)` token overrides following `html-explain` conventions.
- **Visual grammar & grounding**: follow `explain-clearly` (comparison tables, static diagrams only when the subject has a shape) and cite files, lines, or evidence next to claims.
- **Clickable external references**: render cited Jira issues, merge requests, GitHub issues/PRs, and external doc/design URLs in body text as `<a href="<full-url>" target="_blank" rel="noopener noreferrer">original identifier</a>` with the original key or MR token as link text (never generic labels). Resolve `href` from verified sources only — never guess a hostname — and wrap unresolvable tokens in `<span class="unlinked-ref">...</span>`. Single source of truth for href resolution priority and shared validator rules: `html-page-discipline`'s reference file ([html-page-discipline `reference.md`](../html-page-discipline/reference.md)); local [reference.md](reference.md) summarizes only this skill's wrapper flags.
- **Clickable images (static profile)**: save local screenshots to a directory next to the page (for example `.grill-me-html/evidence/` or an `evidence/` folder beside the HTML file) and reference them by relative path from the HTML file; wrap every content `<img>` in `<a href="<relative-image-path-or-https-url>" target="_blank" rel="noopener noreferrer">` so a click opens the full image in a new tab without scripts. Use relative image paths and real existing targets rather than `<img src="file:///...">` URLs or unwrapped images; decorative `<img data-no-zoom>` elements opt out of wrapping while keeping valid relative/`https://` `src`.
- **Image source priority**: relative local path first (`./evidence/shot-1.png`), then stable `https://` URL. Keep static pages base64-free by default — base64 `data:` images are disallowed on static pages (`--allow-base64` on the shared validator is for standalone single-file distribution in `rich` pages, and static `<a>` zoom cannot wrap `data:` URLs anyway).
- **Outlines & assets**: see [reference.md](reference.md) (install table, round & UI outlines, worked example) and [assets/round-shell.html](assets/round-shell.html).
