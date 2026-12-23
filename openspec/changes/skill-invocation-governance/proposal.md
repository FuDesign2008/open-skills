# Proposal: Skill Invocation Governance, Router & grill-me-html Optimization

## Why
1. Every skill without `disable-model-invocation: true` injects its frontmatter `description` into every turn's system prompt. With 75 model-invoked skills (~43,010 chars), always-loaded descriptions consume substantial context budget even when specialized workflows, queues, release scripts, and niche utilities are rarely triggered automatically.
2. The newly added `grill-me-html` skill had a 716-char description, duplicated routing/outline text in `SKILL.md`, serif-only fallback fonts for Chinese pages, and relied purely on LLM discipline to keep output HTML static.

## What Changes
1. Add lightweight model-invoked router `skills/open-skills-router/SKILL.md` so natural-language requests can still discover explicit-only skills without loading 40 full descriptions on every turn.
2. Set `disable-model-invocation: true` on 40 explicit/specialized/low-frequency `user-invocable: true` skills while keeping 19 internal `user-invocable: false` disciplines callable by parent workflows and 17 high-frequency core/ambient skills model-invoked.
3. Optimize `skills/grill-me-html`:
   - Slim `SKILL.md` (56 → 40 lines) and `description` (716 → 354 chars, -50.6%) while preserving all contract phrases.
   - Extract deterministic static-HTML validator `skills/grill-me-html/scripts/validate-html-page.mjs`.
   - Polish `assets/round-shell.html` with CJK-friendly system sans-serif stack and accent-highlighted `.recommendation` cards in both light and dark modes.
4. Tighten `scripts/lint-skill-description.mjs`: keep 1024-char hard limit, tighten model-invoked soft target to 500 chars (950 for explicit-only), forbid `user-invocable: false` + `disable-model-invocation: true` dead-skill conflicts, and print always-loaded description budget stats.
5. Update `AGENTS.md` governance tables and regenerate `docs/generated/skills-index.md`.

## Impact
- Cuts always-loaded system prompt description budget by >50% immediately.
- Zero breaking changes to `user-invocable: false` sub-skills or existing workflow/grill-me-html contract tests.
