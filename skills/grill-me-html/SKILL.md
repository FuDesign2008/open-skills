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

> HTML-first host on top of the `grilling` design-tree interview. `grilling` owns the interview protocol; this host always writes one static HTML page per round (question detail + design-tree context), keeps chat to the brief round plus page path, and covers a generic branch for expressing a UI issue in HTML.

## Prerequisite check

At startup, verify every frontmatter `dependencies` entry is available: `grilling`, `system-browser-open-discipline`, `explain-clearly`, `html-explain`. If any is missing, **abort** with the install table in [reference.md](reference.md). Do not silently degrade.

## Companion

`grilling` owns the design-tree interview: design tree, rounds, the frontier, numbered questions with recommended answers. This host owns the HTML-first presentation layer, output files, browser open, and the UI-issue expression branch. Reuse `explain-clearly`'s visual grammar and `html-explain`'s lightweight page and color-scheme conventions rather than copying their rule text.

## Route elsewhere

- Plain grilling without HTML pages → `grilling`
- Pure concept or mechanism explanation → `explain-clearly`
- Explaining an MR/PR/diff/local change → `html-explain`
- Hands-on tutorial or onboarding → `teach`
- Turning a design doc into a review doc → `tech-review-doc`

## Triggers and entry modes

| Phrasing | Mode |
|----------|------|
| 「grill-me-html」「HTML 版 grill-me」「用 HTML 拷问我」 | Full HTML-first grilling run |
| 「看不懂 Q2」「用 HTML 解释这个问题」「用 HTML 展开 Q2」 during an existing grilling session | On-demand single-question HTML deep explanation |
| 「这个 UI 问题用 HTML 讲清楚」「用 HTML 表达这个 UI 问题」 | Generic UI-issue HTML expression |

The skill is user-invocable and is also loadable on demand inside a grilling session when a question is hard to grasp. It does not take over a normal grilling session unless the user asks for HTML.

## Full grilling flow

1. Run the prerequisite check and load `grilling`.
2. Follow `grilling`'s protocol unchanged: build the design tree; work in rounds; compute the frontier; write each question numbered with its recommended answer. Do not ask questions whose prerequisites are still unsettled.
3. Every round, write one static HTML page for the round. Never judge whether the user will understand the questions; the page is always produced for all frontier questions.
   - Page path: `.grill-me-html/<topic-slug>-<local-YYYYMMDD-HHmm>.html`
   - Follow the page contract below and the round outline in [reference.md](reference.md); use [assets/round-shell.html](assets/round-shell.html) as a layout reference.
   - Open the page for human view by loading and following `system-browser-open-discipline`.
4. Reply in chat with the brief round only: each question's number and title, its one-line recommended answer, and the HTML page path. Do not paste the page body into chat.
5. Wait for the user's answers. In the next round write a new file; leave earlier files in place. Do not edit the workspace gitignore.

## On-demand single-question explanation

When the user says they cannot understand a question or asks for an HTML explanation of one question — including inside a plain `grilling` session — write a new static HTML page focused on that question using the same page contract and design-tree context, open it via `system-browser-open-discipline`, and return the path in chat. Keep the grilling round waiting for the user's answer.

## UI-issue HTML expression branch

Use this when the user wants a UI issue expressed as HTML for communication with a designer, developer, or reviewer. It is a generic presentation page, not a fix or acceptance workflow gate.

1. Gather what exists: real-device screenshots and measurements when available; the user's screenshots, description, and code references otherwise.
2. When real-device evidence is unavailable, analyze statically from the given material and explicitly mark the gaps as "not reproduced on real device" (in the user's language). Do not invent measurements or design values.
3. Write a static HTML page under `.grill-me-html/` with the UI outline in [reference.md](reference.md): issue statement and original screenshot → component/code location → reproduction path and environment → measurement/screenshot evidence → root-cause analysis → candidate fix comparison and recommendation → open questions.
4. Open the page via `system-browser-open-discipline`; return the path in chat without pasting the page body.

## Page contract

- Static HTML only: no scripts and no interactive controls; answers stay in chat. Represent time-ordered content as a numbered sequence instead of a step player.
- Use inline CSS with CSS custom properties and the shell's color scheme: `color-scheme: light dark`, light tokens by default, and `@media (prefers-color-scheme: dark)` overriding only those tokens. Every component rule uses `var(--*)` so the page stays readable under the OS preference.
- Follow `explain-clearly`'s visual grammar: a role-handoff diagram when roles hand off items, a comparison table for options or mapping, a static diagram for topology/flow; omit the visual when the subject has no shape. Cite files, lines, or evidence next to the claim they support.
- A round page includes the round's title and one-sentence subject; design-tree context (settled decisions summary, the round's position in the tree, which downstream questions each answer unlocks); and one block per frontier question with the restated question, why it matters, an options comparison table, a diagram when applicable, and the recommendation with its consequence.
- A UI-issue page follows the UI outline in [reference.md](reference.md).

## Output naming

`.grill-me-html/<topic-slug>-<local-YYYYMMDD-HHmm>.html`

Create the directory when needed. Always write a new file; leave prior files in place. Do not edit the workspace gitignore.

## Reference

- [reference.md](reference.md) — dependency install table, round page outline, UI-issue outline, public-placeholder worked example.
- [assets/round-shell.html](assets/round-shell.html) — minimal static layout shell with OS light/dark tokens.
