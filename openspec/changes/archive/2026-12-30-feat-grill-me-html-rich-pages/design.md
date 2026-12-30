# Design

## Context

See `proposal.md` for motivation and `specs/grill-me-html/spec.md` for the behavior contract. The shared `html-page-discipline` validator already supports `static` and `rich` profiles. Only the `grill-me-html` wrapper hardcodes `static`; no shared-validator feature work is needed.

The user explicitly approved keeping HTML mandatory, allowing the agent to choose static or rich presentation, and continuing through implementation and MR submission. Plain-chat output remains outside this skill and belongs to `grilling`.

## Goals / Non-Goals

**Goals:**

- Preserve existing callers and static validation by default.
- Expose rich validation through both the programmatic wrapper and CLI.
- Keep content mode (`round` / `ui`) independent from presentation profile (`static` / `rich`).
- Give the agent clear selection guidance and preserve readable core content when rich interaction is present.

**Non-Goals:**

- Adding a chat-only `grill-me-html` mode.
- Changing `html-page-discipline`, `html-explain`, the static round shell, or shared validator defaults.
- Adding answer submission forms, external script dependencies, base64 image support, or a browser automation framework.
- Renaming the skill or changing its invocation governance.

## Decisions

### 1. Add a backward-compatible profile option to the existing wrapper

Extend `validateHtmlText(html, { mode = "round", baseDir, profile = "static" } = {})` and pass `profile` to the shared validator while retaining `allowBase64: false` and the existing link/image options. `validateHtmlFile` already forwards options and needs no new interface.

Extend the CLI with `--profile static|rich`; reject unsupported values with exit 2. Include both mode and profile in successful output. Existing commands that omit `--profile` retain static behavior.

Alternative considered: adding `rich` as a third `--mode`. Rejected because mode controls required document sections, while profile controls script and image rules; the two dimensions must remain orthogonal.

### 2. Select presentation per page, not per individual question

Every round still creates exactly one HTML page containing the whole frontier. Use static by default; use rich when branch, state, or sequence interaction materially improves understanding. Do not split one round between chat and multiple presentation formats.

Alternative considered: allowing chat for simple rounds. Rejected by the user because side-by-side browser and terminal review is a deliberate benefit of this skill.

### 3. Reuse shared rich-page rules instead of defining a second interactive contract

The skill and reference will point to `html-page-discipline` for rich script and image requirements. Rich pages may use inline, display-oriented scripts and controls; inline event handlers remain disallowed by the shared validator. Content images use the shared rich lightbox contract, while static images retain their existing new-tab anchors.

Core questions, options, recommendations, evidence, and open questions remain readable without interacting with controls. Answers continue in chat because a local HTML page has no trusted channel for advancing the `grilling` session.

### 4. Prove default compatibility and rich behavior with focused tests

Add wrapper tests for:

- omitted profile rejecting scripts;
- `profile: "rich"` accepting a compliant script in both round and UI modes;
- rich link checks remaining active;
- rich content images requiring the shared lightbox and passing with the real snippet;
- CLI `--profile rich` succeeding, default static failing on the same script, and invalid profile exiting 2.

Update contract assertions and eval expectations so documentation and examples describe HTML-only output with static/rich selection. Regenerate the skill index rather than editing it manually.

## Risks / Trade-offs

- [The shared validator checks structure, not runtime JavaScript behavior] → Keep core content readable without controls, reuse the shared lightbox snippet, and avoid introducing a browser-runtime requirement into this wrapper change.
- [The agent may overuse rich pages] → Keep static as the explicit default and tie rich selection to branch, state, or sequence exploration benefits.
- [Rich images follow different rules from static images] → Test both the missing-lightbox failure and real-snippet success paths, and document the profiles separately.
- [Renamed spec requirements may leave stale descriptive references] → Grep old requirement names and static-only wording across skills, specs, docs, tests, and evals before archive.

## Migration Plan

Existing static pages and wrapper calls require no migration. New callers opt into rich output with `{ profile: "rich" }` or `--profile rich`. Rollback is limited to the wrapper option and documentation changes; shared validator behavior is untouched.
