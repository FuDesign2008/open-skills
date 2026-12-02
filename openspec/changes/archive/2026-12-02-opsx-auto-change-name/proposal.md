# Proposal

## Why

Manual-mode OPSX hosts treat a generated OpenSpec change directory name as a pause gate. Naming is low-stakes and rule-derivable; that extra stop blocks analysis without improving correctness. Grill locked: settle the name automatically, keep substantive stage-exit confirmations.

## What Changes

- **opsx-solve-workflow**: Stage 0 settles a kebab-case change name (user-provided wins) and announces it; no naming menu / wait. Manual Stage 1 still confirms problem understanding; create the change directory only after that confirmation. Update `reference.md` and the related Common mistakes row.
- **opsx-jira-fix-workflow**: Manual Stage 1 / Stage 3 stop waiting on candidate change names. Announce the settled name per `fix-<jira-id-lower>-<short-topic>`, create (or reuse) the draft like auto mode for naming, then continue. Keep the continue-fix ambiguity ask when multiple matches exist.
- **BREAKING** for operators who relied on an explicit “confirm this name” stop: that stop is removed; override only by supplying a name.

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `opsx-solve-workflow`: add a requirement that change names are auto-settled; naming is not a manual pause gate.
- `opsx-jira-fix-workflow`: add the same auto-settle naming contract for Stage 1 / Stage 3.

## Impact

- Skills: `skills/opsx-solve-workflow/SKILL.md`, `skills/opsx-solve-workflow/reference.md`, `skills/opsx-jira-fix-workflow/SKILL.md`
- Specs: delta under both capabilities above
- No runtime code, no description-length / deid surface expected
