# Design

## Context

The public skills library hosts several PDCA workflows. A project may want an observability advisory during planning and before delivery, but the advisory's content is project-specific and must not enter the public repository. The design therefore separates a neutral **extension point** (this repository) from a configured **provider skill** (installed per project).

The branch implements the extension point, the four host call points, and the registry coverage entry. It does not implement a provider, event taxonomy, or metric query.

## Goals / Non-Goals

**Goals:**

- One neutral skill that decides when to ask, how to read configuration, and whom to call.
- A three-state project preference: `enable`, `disable`, or undeclared (ask once).
- A soft provider gate that runs before any question, so projects without a provider never see a dead end.
- A fixed provider contract (C1–C4) that keeps the host ignorant of observability content.
- Two host exits per solve-family workflow: `plan` and `pre-delivery`.
- Never block or hang a host, including unattended runs.

**Non-Goals:**

- Defining what is worth tracking, event names, parameters, sampling, or privacy rules.
- Querying metric platforms or performing post-release verification in this repository.
- Bundling or naming a real provider.
- Adding a new configuration file or a new host state field.

## Decisions

### Strong dependency on the discipline, soft dependency on the provider

Hosts declare `observability-advisory-discipline` in frontmatter `dependencies`, so a missing discipline aborts at the stage-0 prerequisite check with install guidance. The **provider** is resolved at runtime and is not a frontmatter dependency: a missing provider must degrade visibly but never abort, and most projects configure none.

### Provider gate comes before the question

Resolution order is preference → disable short-circuit → provider gate → enabled/undeclared decision. A project that disabled the advisory must not pay for a provider lookup, and a project with no provider must never see an enable/disable question whose other branch cannot work.

### Configuration reuses the existing preference block

`observability-advisory` and `observability-advisory-provider` live in the existing engineering-preferences block of `AGENTS.md` (then `CLAUDE.md`). No new configuration file is introduced. In a multi-repo workspace marked by `.omc-workspace`, a repository-level declaration wins; the workspace root is a fallback only.

### Write back one line, never the provider key

When an undeclared project answers the project-level question, the skill adds exactly one `observability-advisory: enable|disable` line to the file that already carried the preferences block. It never writes `observability-advisory-provider`, because wiring a provider is an explicit project decision. If no preferences block exists, the skill reports the line to add and applies the answer to this run only.

### Unattended runs treat undeclared as skip

Non-interactive invocations, queues, and channels that cannot answer never receive a question. Undeclared means "skip for this run"; the preference is not written, and the next attended run can ask. When `ai-proxy-discipline` is active, the host proxy answers in the human's seat.

### Cross-stage continuity lives in the provider artifact

The provider writes `.omc/observability/<task-key>.md` and is idempotent by task key. The `pre-delivery` call reads back the `plan` artifact. The host keeps no observability state and does not parse the artifact.

### Runtime writes are exempt at restricted exits

The plan and pre-delivery exits may restrict Edit/Write for normal host work. The preference write-back and the provider artifact are explicitly allowed there, so the advisory does not fight the host's stage restriction.

### Hosts may keep a one-line provider-gate summary

Thin reference forbids copying resolution steps and three-state branches, not every sentence about the gate. A single line stating that an unconfigured provider is silent and a configured-but-missing provider prints one visible line is allowed, because it tells the agent which path the exit takes. The authoritative order and details remain in the discipline.

### The report-output-format delta merges into the existing exception list

The delta adds `.omc` runtime state as an excluded class beside the capability's existing exception enumeration. On archive it must be merged into that single exception list; two parallel lists must not survive. This round only records the merge obligation.

## Risks / Trade-offs

- **Noise** → three-state preference, provider gate, and unattended no-ask behavior keep the capability silent by default.
- **Silent misconfiguration** → a configured-but-missing provider prints one visible line instead of disappearing.
- **Host blockage** → failure semantics require a neutral line and continued host flow; unknown statuses are not reinterpreted as decisions.
- **Public-repo leakage** → provider examples use `<provider-skill>`; the skill carries no event or platform knowledge.
- **Registry drift** → the skill is whitelisted with a recorded reason and its only outputs are `.omc` runtime state plus a preference line.

## Migration Plan

Add the skill, wire the four hosts, update the registry and docs, then validate and archive. Rollback is a revert of this change. No data migration and no new configuration file.

## Open Questions

None. The provider contract is fixed at C1–C4, and provider content is out of scope for this repository.
