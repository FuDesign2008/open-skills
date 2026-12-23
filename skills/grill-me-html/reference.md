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
