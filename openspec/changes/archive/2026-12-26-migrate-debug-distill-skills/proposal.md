# Proposal

## Why

`debug-workflow` and `distill-session` are currently installed from `learn-from-claude`, but `debug-workflow` is also referenced as a handoff target by five tracked files in `open-skills`. Keeping these workflows in a separate repository makes `open-skills` depend on an external source for its own described contracts. `task-router` and `coding-workflow` should not be migrated: the former adds a broad always-on routing layer, and the latter is neither installed nor referenced.

## What Changes

- Add a self-contained `debug-workflow` skill to `skills/debug-workflow/`, covering reproduction, causal tracing, falsifiable hypotheses, minimal non-masking fixes, verification, and bounded failure recovery.
- Add a self-contained `distill-session` skill to `skills/distill-session/`, covering implicit-reasoning extraction, attribution testing, rule integration, and weak-model revalidation.
- Remove references to `task-router` and `coding-workflow` from the migrated texts, and replace fixed target mappings with generic target-skill selection.
- Keep both skills independent: neither declares third-party or OpenSpec companion dependencies in frontmatter. Runtime evidence and browser tools are optional enhancements with explicit fallbacks.
- Provide at least five `evals/evals.json` cases per new skill and update generated skill indexes and repository documentation.

## Capabilities

### New Capabilities
- `debug-workflow`: Evidence-gated diagnosis and minimal repair of non-trivial bugs without requiring a companion workflow.
- `distill-session`: Extract and validate transferable behavioral rules from model session traces, then integrate them into a target skill.

### Modified Capabilities

## Impact

New directories under `skills/debug-workflow/` and `skills/distill-session/`, repository skill documentation, `openspec/` artifacts, and existing prose references to `debug-workflow` checked for behavioral consistency. No changes to `solve-workflow`, `analysis-core`, `runtime-evidence-debug` dependency layers, `task-router`, `pr-code-review`, or `learn-from-claude` source files.
