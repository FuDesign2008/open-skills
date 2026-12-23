# Design

## Context

Before this change the library routed report products through `report-output-discipline` and the `report-output-format` capability: a product registry classified artifacts as `machine` / `dual` / `human`, and every `human` + `接入` report had to land a Markdown source plus a derived HTML rendered by `scripts/render-core.mjs`. `goal-driven-queue` also imported that core to render records, review pages, and evidence pages. The queue and standalone long run additionally wrote review/evidence JSON inputs for those pages.

## Decisions

1. **Delete the discipline instead of slimming it.** The classification existed only to decide who gets a derived HTML. Once derivation is gone, the registry and consumer-class rules have no job left; hosts state their own deliverable format directly.
2. **Markdown is the default report deliverable.** A human reads Markdown with a browser Markdown viewer extension; `system-browser-open-discipline` already routes `.md` opens to the system default browser.
3. **HTML products own their HTML contract.** `explain-clearly` and `html-explain` write HTML directly and require no Markdown source. That behavior is unchanged, now stated as a contract.
4. **Queue and long-run HTML views are removed.** Queue records stay Markdown; standalone and queue runs no longer write review/evidence JSON or HTML pages. `verification.md` remains the acceptance document; an interactive handback opens `verification.md`.
5. **Queue-child report content stays.** The child engines still include problem, cause, completed fix, and an evidence list in the completion report; only the HTML-prohibition sentence is removed.

## Rejected alternatives

- **Keep a slimmed `report-output-discipline`.** Still requires dependency declarations and a shared rule hosts do not need; deletion avoids a second source of truth.
- **Move the renderer into `goal-driven-queue`.** Keeps HTML views the decoupled contract no longer needs and preserves the Markdown-to-HTML renderer.
- **Keep derived HTML as optional on-demand.** Leaves the renderer and its tests alive for a workflow nobody requires.

## Risks

- Consumers of `report-output-discipline` (8 hosts) lose the dependency; the rewritten contract test greps for leftover references.
- Users who relied on generated `.html` files read the Markdown directly (with a Markdown viewer extension); `verification.md`, reports, and specs stay at their existing Markdown paths.
- Legacy `.html` files already in working trees are untouched; no cleanup is attempted.

## Non-goals

- `explain-clearly` and `html-explain` direct-HTML contracts stay unchanged.
- Unrelated `.gitignore` entries stay.
- No migration or conversion of existing derived HTML files.
