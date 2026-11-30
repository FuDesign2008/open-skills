# Proposal

## Why

Workflow hosts decide when to plan, verify, and deliver, but they have no neutral moment to ask whether a change needs observability. Adding that question inside each host would duplicate configuration parsing, provider detection, and failure handling four times, and any business-specific event design would leak into a public skills library.

The library needs one optional, provider-neutral extension point: it decides **when to ask, how to read project configuration, and whom to hand off to**, while the project configures a provider skill that owns event design, metric queries, and post-release verification. Projects that configure nothing never see the capability.

## What Changes

- Add `observability-advisory-discipline`: a user-invocable host discipline with a three-state project preference (`enable` / `disable` / undeclared), a soft provider gate that runs before any question, the C1–C4 provider contract, silent no-op behavior for unattended runs, and non-blocking failure semantics.
- Wire the four solve-family hosts (`solve-workflow`, `opsx-solve-workflow`, `jira-fix-workflow`, `opsx-jira-fix-workflow`) through frontmatter `dependencies` plus one thin hook at the `plan` exit and one at the `pre-delivery` exit.
- The two Jira hosts also require a post-release verification spec for repair scenarios and write the checklist back to Jira before delivery.
- Register the skill under the `report-output-format` coverage rule: it is added to the coverage whitelist with a recorded reason, and `.omc` runtime state is documented as an excluded class.
- Update the AGENTS.md skill table and the generated skills index.

No business-specific provider is bundled. Every provider example uses the `<provider-skill>` placeholder.

## Capabilities

### New Capabilities

- `observability-advisory-discipline`: Optional, provider-neutral advisory extension point for workflow hosts; three-state preference, soft provider gate, C1–C4 contract, unattended no-ask behavior, and runtime-write exemption.

### Modified Capabilities

- `workflow-contract-sync`: the four solve-family hosts declare the discipline as a strong dependency and call it at the plan and pre-delivery exits, with thin references and non-blocking failure behavior.
- `report-output-format`: `.omc` runtime state is an excluded class for report-product registration, and the advisory discipline is covered by a whitelist entry with a reason.

## Impact

- New: `skills/observability-advisory-discipline/SKILL.md`, `skills/observability-advisory-discipline/evals/evals.json`.
- Hosts: `skills/solve-workflow/SKILL.md`, `skills/opsx-solve-workflow/SKILL.md`, `skills/jira-fix-workflow/SKILL.md`, `skills/opsx-jira-fix-workflow/SKILL.md` (dependency + two thin hooks each); `skills/solve-workflow/reference.md` missing-notice dependency enumeration updated (the only host with such an enumeration).
- Registry: `skills/report-output-discipline/reference.md` (whitelist entry, `.omc` runtime-state excluded class, refreshed evidence anchors).
- Docs: `AGENTS.md` skill table row; `docs/generated/skills-index.md` regenerated.
- OpenSpec: this change → archive into `openspec/specs/observability-advisory-discipline/` plus deltas into `workflow-contract-sync` and `report-output-format`.
