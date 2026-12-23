---
name: grill-me-html
version: "1.0.0"
user-invocable: true
dependencies:
  - grilling
  - system-browser-open-discipline
  - explain-clearly
  - html-explain
description: "HTML-first grilling host: wraps the grilling design-tree interview and always writes one static HTML page per round (all frontier questions, options comparison, diagrams, recommendation, design-tree context), plus a generic branch for expressing a UI issue in HTML. Use when the user says 「grill-me-html」「HTML 版 grill-me」「用 HTML 拷问我」「用 HTML 展开这个问题」「看不懂这个问题，用 HTML 解释」「UI 问题用 HTML 讲清楚」 or asks for HTML grilling, an HTML explanation of a hard-to-grasp grilling question, or a UI issue expressed as an HTML page. Do NOT use for plain grilling without HTML (grilling), pure concept explanation (explain-clearly), MR/PR/diff explanation (html-explain), hands-on tutorials (teach), or design-doc review (tech-review-doc)."
---

# Grill Me HTML

> HTML-first host on top of the `grilling` design-tree interview: every round writes one static HTML page, chat keeps the brief round + page path; also provides on-demand single-question HTML explanation and a generic UI-issue HTML expression branch.

## Prerequisite check and companion

Verify every frontmatter dependency (`grilling`, `system-browser-open-discipline`, `explain-clearly`, `html-explain`); if any is missing, **abort** with the install table in [reference.md](reference.md). `grilling` owns the design-tree protocol (rounds, frontier, numbered questions, recommended answers); this host owns HTML presentation, output files, browser open, and the UI-issue branch.

## Route elsewhere

Plain grilling without HTML → `grilling`; pure concept or mechanism → `explain-clearly`; MR/PR/diff change → `html-explain`; hands-on tutorial → `teach`; design-doc review → `tech-review-doc`.

## Entry modes (user-invocable; also loadable on demand in a grilling session, never taking over plain grilling unless HTML is asked)

- 「grill-me-html」「HTML 版 grill-me」「用 HTML 拷问我」 → full HTML-first grilling run
- 「看不懂 Q2」「用 HTML 解释这个问题」「用 HTML 展开 Q2」 → on-demand single-question HTML explanation
- 「这个 UI 问题用 HTML 讲清楚」「用 HTML 表达这个 UI 问题」 → generic UI-issue HTML expression

## Full grilling flow

1. Follow `grilling`'s design-tree protocol unchanged: work in rounds, compute the frontier, number questions, give recommended answers. Do not ask questions whose prerequisites are unsettled.
2. Every round, write one static HTML page for the whole round — never judge whether the user will understand; produce it for all frontier questions. Path: `.grill-me-html/<topic-slug>-<local-YYYYMMDD-HHmm>.html` (new file each time, leave prior files, do not edit the workspace gitignore). Use [assets/round-shell.html](assets/round-shell.html) and the round outline in [reference.md](reference.md).
3. Open the page via `system-browser-open-discipline`; reply in chat with the brief round only (each question's number and title, its one-line recommended answer, and the page path) — do not paste the page body.
4. Wait for answers; the next round writes a new file.

## On-demand single-question explanation

When the user says they cannot understand a question or asks for its HTML explanation — including inside a plain `grilling` session — write a new static page focused on that question with the same page contract and design-tree context, open it via `system-browser-open-discipline`, return the path in chat, and keep the grilling round waiting.

## UI-issue HTML expression branch

For a UI issue expressed as HTML for communication (generic page, not a fix/acceptance gate): gather real-device screenshots and measurements when available; otherwise analyze from the user's screenshots/description/code references and explicitly mark gaps as "not reproduced on real device" without inventing measurements or design values. Write a static page under `.grill-me-html/` using the UI outline in [reference.md](reference.md), open via `system-browser-open-discipline`, return the path only in chat.

## Page contract

- Static HTML only: no scripts or interactive controls; answers stay in chat; represent time-ordered content as a numbered sequence, not a step player.
- Inline CSS using the shell's light/dark tokens: `color-scheme: light dark` plus `prefers-color-scheme: dark` token overrides; follow `html-explain`'s color-scheme conventions.
- Follow `explain-clearly`'s visual grammar (role-handoff diagram, comparison table, static diagram; omit the visual when the subject has no shape); cite files, lines, or evidence next to claims.
- Round page: title + one-sentence subject; design-tree context (settled decisions, round position, downstream unlocks); every frontier question's restated question, why it matters, options table, diagram when applicable, recommendation and consequence (full outline in reference.md).
- UI-issue page: follow the UI outline in reference.md.

Reference: [reference.md](reference.md) — install table, outlines, worked example; [assets/round-shell.html](assets/round-shell.html) — static shell with OS light/dark tokens.
