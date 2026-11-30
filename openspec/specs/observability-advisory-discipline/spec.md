# observability-advisory-discipline Specification

## Purpose
TBD - created by archiving change observability-advisory-discipline. Update Purpose after archive.

## Requirements

### Requirement: Advisory runs only at host-provided exits

The skill MUST act only at the two stages a host passes: `plan` and `pre-delivery`. Any other `stage` value MUST be a no-op that returns control to the host without a message. The skill MUST NOT use a timer, scan repositories on its own, or invent a call point the host did not provide. When a human invokes it directly, the caller MUST supply `stage` as `plan` or `pre-delivery`.

#### Scenario: Unknown stage is a no-op

- **WHEN** a host passes a `stage` other than `plan` or `pre-delivery`
- **THEN** the skill returns control silently and performs no lookup, question, write, or invocation

#### Scenario: Direct invocation supplies a stage

- **WHEN** a human invokes the skill without a host
- **THEN** the caller supplies `stage` as `plan` or `pre-delivery`, and any other value is a no-op

### Requirement: Skill is user-invocable and stays neutral

`observability-advisory-discipline` MUST set `user-invocable: true` and publish Chinese and English triggers. It MUST decide only when to ask, how to read configuration, and whom to call. It MUST NOT define what is worth tracking, event naming, metric queries, or post-release verification; those belong to the configured provider skill.

#### Scenario: Direct human trigger

- **WHEN** the user says 「要不要打点」「埋点建议」「观测建议」 or "observability advisory"
- **THEN** the agent applies this discipline at a host-provided or explicitly named point, if one exists

#### Scenario: Business content stays with the provider

- **WHEN** the advisor must judge whether a change needs tracking or how an event should be named
- **THEN** the judgment comes from the configured provider, not from this skill

### Requirement: Three-state preference resolution

The skill MUST read `observability-advisory: enable|disable` from `<repo-root>/AGENTS.md` first, then `<repo-root>/CLAUDE.md`. `enable` means enabled; `disable` means disabled; absence means undeclared and MUST NOT be inferred. A repository-level declaration MUST win.

#### Scenario: Undeclared is not inferred

- **WHEN** neither file declares the key
- **THEN** the state is undeclared; the skill does not infer `enable` or `disable` from other project signals

#### Scenario: Repository declaration wins

- **WHEN** `AGENTS.md` declares the key and `CLAUDE.md` declares a different value
- **THEN** the `AGENTS.md` value is authoritative

### Requirement: Workspace fallback applies only when the repository is silent

When the repository sits inside a workspace whose nearest ancestor carries `.omc-workspace`, and the repository itself does not declare the key, the skill MUST read the same key from the workspace-root `AGENTS.md`, then `CLAUDE.md`. The workspace value MUST be a fallback only; a repository-level declaration MUST always win.

#### Scenario: Sub-repository inherits the workspace value

- **WHEN** the sub-repository declares no key, the nearest `.omc-workspace` ancestor declares `enable` at its root
- **THEN** the skill reads `enable` and does not ask the project-level question

#### Scenario: Repository overrides the workspace

- **WHEN** the workspace root declares `enable` and the repository declares `disable`
- **THEN** the repository value `disable` wins

### Requirement: Provider gate runs before any question

The skill MUST read `observability-advisory-provider` from the same configuration chain. A provider is available when the named skill is loadable in this session: it appears in the available-skills list, or its `SKILL.md` is discoverable in the skills location. Detection MUST be a lookup, never an invocation.

#### Scenario: Provider detection is read-only

- **WHEN** the skill checks whether the configured provider is available
- **THEN** it looks the skill up and does not invoke it during detection

### Requirement: Missing provider key is fully silent

When no `observability-advisory-provider` key is configured, the skill MUST stay fully silent: no question, no configuration write, and no provider invocation. For most projects this capability simply does not exist.

#### Scenario: No provider configured

- **WHEN** the preference is `enable` or undeclared and no provider key exists
- **THEN** the skill returns silently and the host continues unchanged

### Requirement: Configured-but-missing provider is visible and non-blocking

When the provider key names a skill that is not loadable, the skill MUST print one visible line `provider not found (configured: <name>)` and continue. It MUST NOT ask, write, invoke, or block the host.

#### Scenario: Stale provider name

- **WHEN** the configured provider skill is not available
- **THEN** the skill prints one `provider not found (configured: <name>)` line and returns control

### Requirement: Disable short-circuits all provider work

When the preference is `disable`, the skill MUST return silently at that point. It MUST NOT detect a provider, ask a question, write configuration, or invoke a provider, even when the configured provider name is stale or missing.

#### Scenario: Disable wins over a stale provider name

- **WHEN** the preference is `disable` and the provider key names a skill that no longer exists
- **THEN** the skill returns silently with no provider-not-found line and no write

### Requirement: Enabled projects invoke the provider with C3 inputs

When the preference is `enable` and a provider is available, the skill MUST invoke the provider with the C3 inputs and relay its status to the host unchanged.

#### Scenario: Enabled plan exit invokes the provider

- **WHEN** the preference is `enable`, the provider is available, and the stage is `plan`
- **THEN** the skill invokes the provider with the C3 inputs and returns the provider status to the host

### Requirement: Undeclared preference asks one project-level question

When the preference is undeclared and a provider is available, the skill MUST ask exactly one project-level question: whether this repository should enable the observability advisory. It MUST NOT ask the per-change question; that belongs to the provider. It SHOULD recommend an option and MAY use plain prose when the session has no structured question capability.

#### Scenario: Project-level question only

- **WHEN** an undeclared project with an available provider reaches a host exit
- **THEN** the skill asks whether the repository should enable the advisory, not whether this change needs tracking

### Requirement: The answer is written back as exactly one line

After an undeclared project answers, the skill MUST add exactly one `observability-advisory: enable` or `observability-advisory: disable` line inside the existing preferences block of the file that carried it, with `AGENTS.md` winning when both carry one. It MUST NOT reformat, reorder, or touch other keys. It MUST NOT write `observability-advisory-provider`.

#### Scenario: Write-back stays one line

- **WHEN** the user answers the undeclared question
- **THEN** exactly one preference line is added to the modified repository root, and no provider key is written

### Requirement: Missing preferences block is reported, not created

When neither `AGENTS.md` nor `CLAUDE.md` exists or carries a preferences block, the skill MUST NOT create a configuration file. It MUST tell the user the exact line to add and apply the answer to this run only.

#### Scenario: No preferences block to extend

- **WHEN** the repository has no existing preferences block
- **THEN** the skill reports the line to add, creates no file, and applies the answer only to the current run

### Requirement: Unattended runs never ask

When no interactive user is present — non-interactive invocation, a goal-driven queue, or any channel that cannot answer — the skill MUST NOT ask. It MUST treat undeclared as "skip for this run", MUST NOT write the preference back, and MUST leave the project-level question to the next attended run. When `ai-proxy-discipline` is active, the host proxy answers in the human's seat instead of blocking.

#### Scenario: Unattended undeclared run skips

- **WHEN** an unattended run reaches a host exit with an undeclared preference
- **THEN** the skill skips the advisory, writes no preference, and returns control without a question

#### Scenario: Proxy answers instead of a human

- **WHEN** `ai-proxy-discipline` is active and the preference is undeclared
- **THEN** the host proxy answers the question through its bounded charter and the run does not block

### Requirement: C1 fixes the configuration surface

`observability-advisory` MUST take `enable` or `disable`; undeclared means ask. `observability-advisory-provider` MUST hold the provider skill name. These two keys MUST be the whole configuration surface.

#### Scenario: Only two keys are read

- **WHEN** the skill resolves configuration
- **THEN** it reads only the preference key and the provider key from the chain

### Requirement: C2 provider status is relayed unchanged

The provider MUST return exactly one of `needs-tracking`, `no-tracking`, or `declined`. The skill MUST relay that value to the host unchanged and MUST NOT reinterpret it.

#### Scenario: Status is relayed verbatim

- **WHEN** the provider returns `declined`
- **THEN** the host receives `declined`, not a rewritten or inferred status

### Requirement: C3 defines the call inputs

The skill MUST pass `stage` (`plan` or `pre-delivery`), `repo-root`, `change-summary`, `task-key`, and `channel`. It MUST NOT require additional fields. Optional extras declared by the provider MUST be supplied only when the host already holds the data.

#### Scenario: Minimal inputs are sufficient

- **WHEN** the skill invokes the provider
- **THEN** the call carries the five C3 inputs and no mandatory extra field

### Requirement: C4 artifact is keyed and idempotent

The provider MUST write its output to `<repo-root>/.omc/observability/<task-key>.md` and MUST be idempotent by `task-key`. The skill MUST sanitize the key for the filename by replacing `/` and spaces with `-`, so both stages for one task map to the same file. The host MUST keep no observability state; cross-stage continuity lives in the artifact.

#### Scenario: Both stages map to one artifact

- **WHEN** the same task key passes through `plan` and then `pre-delivery`
- **THEN** both calls resolve to the same sanitized `.omc/observability/<task-key>.md` path

#### Scenario: Pre-delivery reads back the plan artifact

- **WHEN** the provider runs at `pre-delivery` for a task key that already has a plan artifact
- **THEN** the provider reads that artifact instead of repeating the plan-stage interaction

### Requirement: Advisory failure never blocks the host

When a provider throws, fails to load at invocation time, or returns an unrecognized status, the skill MUST print one neutral line naming the provider and the failure, then continue the host workflow. A missing artifact at `pre-delivery` MUST be recreated by the provider, not reconstructed by the host. An unreadable configuration file MUST be treated as undeclared, with the provider gate still applied. A failed advisory MUST NOT change the host's stage-exit decision.

#### Scenario: Unknown status does not become a decision

- **WHEN** the provider returns a status outside C2
- **THEN** the skill prints one neutral line and the host continues; the value is not treated as `no-tracking` or `declined`

#### Scenario: Missing artifact is recreated by the provider

- **WHEN** the `pre-delivery` call finds no artifact for the task key
- **THEN** the provider recreates it and the host does not reconstruct provider content

### Requirement: Advisory writes are runtime writes exempt from stage restrictions

The preference write-back and the provider artifact under `.omc/observability/` MUST be allowed at the `plan` and `pre-delivery` exits, even when the host stage otherwise restricts Edit/Write. They MUST NOT be treated as a violation of that restriction.

#### Scenario: Write-back is allowed at a restricted exit

- **WHEN** the host stage forbids Edit/Write for ordinary work and the advisory writes its preference line or provider artifact
- **THEN** the write proceeds and is not reported as a stage violation
