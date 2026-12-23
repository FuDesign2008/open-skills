# Design: Skill Slimming Pilot (PR 1)

## Architecture Decisions

1. **Preserve core positioning**: `open-skills` keeps multi-stage PDCA hosts, Jira workflows, unattended queues (`goal-driven-queue` / `ai-proxy`), and OpenSpec traceability. Slimming applies Matt Pocock's `writing-for-agents` levers without abandoning long-run orchestration.
2. **Branch-based progressive disclosure**: main `SKILL.md` keeps only the unconditional spine; conditional branches move to sibling markdown files (`reference.md`, `BRANCHES.md`) reached by sharp context pointers.
3. **Deterministic offloading**:
   - Pair-first conflict-marker scanning moves from duplicated bash blocks in `git-conflict-resolve` to a zero-dependency Node script (`skills/git-conflict-resolve/scripts/check-conflict-markers.mjs`).
   - Dependency completeness checks move from runtime LLM boilerplate (`Prerequisite Skill Check`) to `scripts/install-skills.mjs` reading YAML frontmatter `dependencies:`.
4. **Non-disruptive lint rollout**: `scripts/lint-skill-description.mjs` keeps its existing 1024-char hard limit during PR 1 so the remaining 72 untouched skills are not broken before PR 2.
