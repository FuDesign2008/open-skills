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
description: "HTML-first grilling host: wraps grilling to output one HTML page per round with static or interactive presentation, plus on-demand question or UI-issue HTML pages. Triggers: 「grill-me-html」「HTML 版 grill-me」「用 HTML 拷问我」「用 HTML 展开这个问题」「看不懂这个问题，用 HTML 解释」「UI 问题用 HTML 讲清楚」. Do NOT use for plain grilling, explain-clearly, html-explain, teach, or tech-review-doc."
---

# Grill Me HTML

HTML-first host on top of `grilling`: every round writes one HTML page and replies in chat with the brief round + page path. Choose static or rich presentation for round, on-demand single-question, and UI-issue pages; HTML remains the presentation medium rather than a chat-only round.

## Prerequisites & Boundary

Verify frontmatter dependencies (`grilling`, `system-browser-open-discipline`, `explain-clearly`, `html-explain`, `html-page-discipline`); if any is missing, **abort** with the install table in [reference.md](reference.md). `grilling` owns the design-tree protocol (rounds, frontier, numbered questions, recommendations); `html-page-discipline` owns shared static and rich HTML quality rules and the base validator; this host owns presentation selection, file output, browser opening, and the UI-issue branch. Never take over plain `grilling` unless HTML is requested.

## Presentation Selection

- **Static is the default**: use it for fixed options, evidence, citations, comparisons, and other content whose meaning does not depend on manipulation.
- **Use rich when interaction improves understanding**: branch exploration, state comparison, and sequence walkthroughs are good candidates. Keep one HTML page per round rather than splitting the frontier across chat or multiple pages.
- **Keep the core readable without interaction**: questions, options, recommendations, evidence, and open questions remain visible as ordinary page content. Controls support exploration; answers stay in chat rather than page forms.

## Modes

1. **Full HTML-first grilling** (「grill-me-html」「HTML 版 grill-me」「用 HTML 拷问我」):
   - Follow `grilling`'s design-tree protocol unchanged (rounds, frontier, numbered questions, recommended answers; never ask questions with unsettled prerequisites).
   - Every round, write one HTML page covering all frontier questions to `.grill-me-html/<topic-slug>-<local-YYYYMMDD-HHmm>.html` (new file per round; leave prior files untouched; do not edit `.gitignore`) using the round outline in [reference.md](reference.md) and the selected presentation profile. [assets/round-shell.html](assets/round-shell.html) provides the static shell and shared token baseline.
   - Validate with `node <skill-dir>/scripts/validate-html-page.mjs --mode round --profile <static|rich> <path>`, open via `system-browser-open-discipline`, and reply in chat with only the brief round (each question's number + title, one-line recommendation, and page path). Wait for answers.
2. **On-demand single-question explanation** (「看不懂 Q2」「用 HTML 解释这个问题」「用 HTML 展开 Q2」):
   - Works standalone or inside a plain `grilling` session: write a new HTML page focused on that question with design-tree context and the selected profile, validate with `node <skill-dir>/scripts/validate-html-page.mjs --mode round --profile <static|rich> <path>` (or `--mode ui` for non-round explanation pages), open via `system-browser-open-discipline`, return the path in chat, and keep the round waiting.
3. **UI-issue HTML expression** (「这个 UI 问题用 HTML 讲清楚」「用 HTML 表达这个 UI 问题」):
   - Communication page (not an acceptance gate): include real-device screenshots and measurements when available; otherwise analyze from user screenshots/code and mark unverified gaps explicitly as `"not reproduced on real device"` without inventing measurements.
   - Write to `.grill-me-html/` using the UI outline and selected profile in [reference.md](reference.md), validate with `node <skill-dir>/scripts/validate-html-page.mjs --mode ui --profile <static|rich> <path>`, open via `system-browser-open-discipline`, and return only the path in chat.

`<skill-dir>` in validator commands is the directory containing this `SKILL.md` (for example `<repo>/skills/grill-me-html` in this repository or `~/.agents/skills/grill-me-html` when globally installed). The wrapper resolves `html-page-discipline`'s shared validator relative to itself, so validation works from any working directory.

## Page Contract

- **Static profile**: no `<script>`, no inline event handlers, and no interactive answer controls; represent sequences as numbered lists unless rich presentation is selected.
- **Rich profile**: use inline display-oriented scripts and controls only where they aid exploration. Follow `html-page-discipline`'s rich contract, including its prohibition on inline event handlers and its rich-image rules; keep the static summary and chat-based answer path intact.
- **Light/dark tokens**: inline CSS with `color-scheme: light dark` and `@media (prefers-color-scheme: dark)` token overrides following `html-explain`'s token conventions only, not its static-only presentation restriction.
- **Visual grammar & grounding**: follow `explain-clearly` (comparison tables, diagrams when the subject has a shape) and cite files, lines, or evidence next to claims.
- **Clickable external references**: render cited Jira issues, merge requests, GitHub issues/PRs, and external doc/design URLs in body text as `<a href="<full-url>" target="_blank" rel="noopener noreferrer">original identifier</a>` with the original key or MR token as link text (never generic labels). Resolve `href` from verified sources only — never guess a hostname — and wrap unresolvable tokens in `<span class="unlinked-ref">...</span>`. Single source of truth for href resolution priority and shared validator rules: `html-page-discipline`'s reference file ([html-page-discipline `reference.md`](../html-page-discipline/reference.md)); local [reference.md](reference.md) summarizes only this skill's wrapper flags.
- **Images follow the selected profile**: static pages retain relative-first sources and clickable new-tab zoom anchors; rich pages use the shared rich lightbox when content images are present. Both profiles reject `file://` image sources and base64 `data:` images by default. See [reference.md](reference.md) and the canonical [html-page-discipline image rules](../html-page-discipline/reference.md).
- **Outlines & assets**: see [reference.md](reference.md) (install table, round & UI outlines, worked example) and [assets/round-shell.html](assets/round-shell.html).
