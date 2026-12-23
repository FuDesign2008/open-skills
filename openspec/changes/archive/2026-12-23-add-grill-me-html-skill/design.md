# Design

## Context

Locked with the user through a grilling session: create a user-invocable skill `grill-me-html` in this repository (generic, de-identified). It is a thin host on top of the external companion `grilling`: `grilling` owns the design-tree interview protocol (rounds, frontier, numbered questions with recommended answers); this host owns the HTML-first presentation layer, output files, browser open, and a generic UI-issue HTML expression branch.

## Goals / Non-Goals

**Goals:**

- Follow `grilling`'s design-tree protocol unchanged; the only loop change is that every round always produces one static HTML page for the round — no model judgment of user comprehension.
- Hard dependencies: `grilling`, `system-browser-open-discipline`, `explain-clearly`, `html-explain`; abort with install guidance when any is missing.
- User-invocable triggers plus on-demand entry inside an existing grilling session (「看不懂 Q2」「用 HTML 解释这个问题」), without taking over plain grilling.
- One static HTML page per round containing all frontier questions plus design-tree context; chat keeps only the brief round (question title + one-line recommendation + page path).
- Generic UI-issue HTML expression branch: evidence-backed (real-device screenshots/measurements when available, otherwise static analysis with explicit "not reproduced on real device" gaps); not bound to any platform-specific fix/acceptance gate.
- Output under workspace `.grill-me-html/<topic-slug>-<local-YYYYMMDD-HHmm>.html`; new file every time; do not edit workspace gitignore.
- English skill body; Chinese triggers in a single-line double-quoted description ≤1024 characters; deid-safe placeholders (`example.com`, `my-project`).

**Non-Goals:**

- Forking or vendoring `grilling`, `explain-clearly`, or `html-explain`.
- Interactive HTML controls, answer forms, or scripts.
- Owning UI fix/acceptance gates or platform-specific UI reproduction tooling.
- Replacing plain `grilling`, `explain-clearly`, or `html-explain` for their own subjects.

## Decisions

### Thin host on `grilling`

The interview protocol already exists in the companion `grilling` skill. This host loads `grilling` and follows it; it does not copy the protocol text. It adds the HTML-first layer and routing. Missing dependency aborts with install guidance (no silent degradation), matching this repo's thin-wrap companion pattern.

### Always one static page per round

Because users differ in comprehension, the skill does not decide whether a question "needs" HTML. Every round writes one page for the whole frontier. Chat keeps the brief round (numbered question title, one-line recommended answer, page path) so the user can answer in chat; the page holds the deep explanation.

### Page contract: static + design-tree context

No scripts or interactive controls; answers stay in chat. Page visual grammar reuses `explain-clearly` (role-handoff diagram, comparison table, numbered sequence for time-ordered content) and `html-explain` page/color-scheme conventions. Every round page carries: title + one-sentence subject, design-tree context (settled decisions, position of the round, downstream questions each answer unlocks), and per-question blocks (restated question, why it matters, options comparison table, diagram when applicable, recommendation and consequence).

### On-demand single-question explanation

Inside an existing grilling session (plain or HTML-first), the user can ask for one question to be explained in HTML. The agent writes a new static page focused on that question with the same contract and design-tree context, opens it, returns path, and keeps the grilling round waiting.

### UI-issue expression branch

A generic static page for communicating a UI issue, not a fix/acceptance gate. Sections: issue statement + original screenshot → component/code location → reproduction path/environment → measurement/screenshot evidence → root-cause analysis → candidate fix comparison and recommendation → open questions. Real-device evidence is preferred when present; when only static material is available, the page states the "not reproduced on real device" gaps explicitly.

### Output directory and open channel

`.grill-me-html/<topic-slug>-<local-YYYYMMDD-HHmm>.html` at workspace root. Create the directory when needed; always a new file; leave prior files; never edit `.gitignore`. Open via `system-browser-open-discipline`.

### Assets and reference

`reference.md` holds the dependency install table, round page outline, UI-issue outline, and a public-placeholder worked example. `assets/round-shell.html` is a minimal static shell with OS light/dark CSS custom properties and no scripts.

## Risks / Trade-offs

- [Always generating HTML adds files per round] → New file per round keeps history; naming is timestamped; user accepted the always-on rule over model judgment.
- [Page quality drifts from `explain-clearly` visuals] → Explicitly reference the visual grammar and reuse tokens from `assets/round-shell.html`; leaf/static constraint overrides the optional step-player script.
- [Missing external `grilling`] → Abort with install table; never silently degrade to plain grilling.
- [Deid lint] → Use only `example.com` / `my-project` placeholders; contract test asserts no internal identifiers.

## Migration Plan

Add skill + OpenSpec change + contract test + docs rows + regenerate skills index. Rollback = revert the change commit. No data migration.

## Open Questions

None — design consensus reached before implementation.
