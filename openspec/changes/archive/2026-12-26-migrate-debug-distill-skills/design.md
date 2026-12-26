# Design

## Context

`open-skills` already references `debug-workflow` from five tracked files, but the skill itself is supplied by another repository. OS rules require English platform-neutral instructions, Chinese trigger terms, single-line descriptions, progressive disclosure, positive phrasing, skill-creator evaluation, and worktree isolation. The source repository is local and remains unchanged during implementation.

## Goals / Non-Goals

**Goals:**
- Ship two standalone OS skills that can run without `learn-from-claude` or external debugging companions.
- Preserve the strongest behavioral gates from the source texts while adapting structure and target mappings to OS.
- Preserve or clarify existing textual handoffs to `debug-workflow`.

**Non-Goals:**
- Do not migrate `task-router` or `coding-workflow`.
- Do not integrate either skill into `solve-workflow` or `analysis-core` dependency graphs.
- Do not edit global installation copies, push branches, create PRs, or archive OpenSpec in phase A.

## Decisions

- **New independent directories rather than embedding into an existing skill.** Embedding `debug-workflow` into `runtime-evidence-debug` would invert caller/callee layering; embedding `distill-session` into `learn-and-improve` would merge session-trace attribution with retrospective review. Alternatives reviewed against `skills/runtime-evidence-debug/SKILL.md` and `skills/learn-and-improve/SKILL.md`.
- **No frontmatter `dependencies`.** Both must work on a clean host. `runtime-evidence-debug`, `browser-debug-toolkit`, and `systematic-debugging` may be named only as optional enhancements with an explicit native fallback. Alternatives using hard dependencies would violate the standalone requirement.
- **Progressive disclosure within OS limits.** Each `SKILL.md` targets at most 180 lines and keeps the core gates and selection rules. Longer output formats, checklists, and few-shot detail go into `reference.md` with a loading pointer.
- **Generic target selection for distill integration.** Replace the source table naming `coding-workflow` and `task-router` with rules to choose an existing target skill by scope, use user-provided target skills, and illustrate `debug-workflow` and `solve-workflow` as OS examples.
- **Positive gate wording and output recipes.** Convert source anti-pattern-heavy passages into explicit required sequences and output schemas. Keep necessary boundaries only in concise Do-NOT-use description segments.

## Risks / Trade-offs

- [Migration weakens proven debugging gates while condensing] → Keep a traceability checklist from source phases to new sections and test five pressure scenarios plus regression gates.
- [Distill text still names retired skills] → Repository grep for `task-router`, `coding-workflow`, and `learn-from-claude` inside both new skill directories must return zero.
- [Strong current-model baselines hide weak-model benefit] → Evaluate protocol compliance against explicit assertions and do not claim baseline uplift where baseline already passes.
- [New names affect routing budget] → Keep descriptions under the 500-character soft target and include Do NOT use boundaries.

## Migration Plan

Implement and verify locally in the worktree. In a later authorized delivery phase, merge the OS PR, remove the two legacy global installations and their lock entries, then install from `FuDesign2008/open-skills`. Only after source attribution is verified can `learn-from-claude` installations, Skillfile declarations, local folder, and remote repository be removed.
