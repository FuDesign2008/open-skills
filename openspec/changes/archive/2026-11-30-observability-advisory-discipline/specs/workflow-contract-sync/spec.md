## ADDED Requirements

### Requirement: solve family hosts SHALL strong-depend on observability-advisory-discipline

The four solve-family hosts (`solve-workflow` / `opsx-solve-workflow` / `jira-fix-workflow` / `opsx-jira-fix-workflow`) MUST declare `observability-advisory-discipline` in frontmatter `dependencies`, and each MUST cover it in the stage-0 prerequisite skill check (missing → abort with install guidance). The provider skill MUST remain a runtime-resolved dependency, not a frontmatter dependency: its absence MUST NOT abort a host.

#### Scenario: Missing discipline aborts at stage 0

- **WHEN** a solve-family host runs without `observability-advisory-discipline` installed
- **THEN** the host aborts at the prerequisite check with install guidance and does not silently omit the advisory hook

#### Scenario: Missing provider does not abort

- **WHEN** the discipline is installed but the configured provider skill is not available
- **THEN** the host starts normally and the advisory reports the missing provider without aborting

### Requirement: solve family hosts SHALL call the advisory at the plan exit

Each solve-family host MUST call `observability-advisory-discipline` with `stage=plan` after the plan is produced and before the mode-exit stop/auto decision. The call MUST pass the C3 inputs and relay the returned status unchanged; the host MUST keep no observability state and MUST continue regardless of the advisory result.

#### Scenario: Plan exit calls the advisory

- **WHEN** a solve-family host finishes producing its plan
- **THEN** it calls the advisory with `stage=plan` before the manual/auto exit decision

#### Scenario: Plan-stage advisory result never blocks

- **WHEN** the plan-stage advisory returns `declined`, fails, or stays silent
- **THEN** the host continues to its normal exit decision

### Requirement: solve family hosts SHALL call the advisory at the pre-delivery exit

Each solve-family host MUST call the discipline with `stage=pre-delivery` after verification and before `delivery-discipline`; `jira-fix-workflow` MUST additionally call it before the pass confirmation that enters stage 9. The call MUST pass the C3 inputs, relay the returned status unchanged, keep no host state, and continue regardless of the advisory result.

#### Scenario: Pre-delivery exit calls the advisory

- **WHEN** a solve-family host passes verification and is about to load `delivery-discipline`
- **THEN** it calls the advisory with `stage=pre-delivery` before delivery

#### Scenario: Pre-delivery advisory result never blocks delivery

- **WHEN** the pre-delivery advisory returns `declined`, fails, or stays silent
- **THEN** the host continues to its normal delivery path

### Requirement: Jira fix hosts SHALL require a post-release verification checklist for repair scenarios

For a repair scenario in `jira-fix-workflow` or `opsx-jira-fix-workflow`, the host MUST require a post-release verification checklist from the provider and MUST write it back to the issue before `delivery-discipline` runs. The checklist's field details belong to the provider contract and are out of scope for this repository. A run without a checklist MUST NOT invent one in the host.

#### Scenario: Repair plan produces a verification checklist

- **WHEN** a Jira repair scenario reaches the advisory at the plan exit
- **THEN** the provider returns a post-release verification checklist for the host to carry to delivery

#### Scenario: Checklist is written back before delivery

- **WHEN** a Jira repair run has a verification checklist at the pre-delivery exit
- **THEN** the host writes it back to the issue before `delivery-discipline` runs

### Requirement: Hosts SHALL thin-reference the advisory

Hosts MUST reference the discipline with one short hook per exit. A host MAY include a one-line provider-gate summary (for example: silent when no provider is configured; a configured-but-missing provider prints one visible line). Hosts MUST NOT paste the full resolution steps, three-state branch logic, C3 input table, failure semantics, or configuration keys.

#### Scenario: Host body carries no methodology copy

- **WHEN** an agent reads a solve-family host's advisory hook
- **THEN** it finds a one-line pointer, at most a one-line provider-gate summary, and the stage value, not a copy of the discipline's resolution steps or three-state branches

### Requirement: Hosts SHALL allow the advisory's runtime writes at their exits

The preference write-back and the provider artifact under `.omc/observability/` MUST be allowed at these exits and MUST be treated as runtime writes exempt from the stage's Edit/Write restriction.

#### Scenario: Runtime write is allowed at a restricted exit

- **WHEN** the plan exit otherwise forbids Edit/Write and the advisory writes its preference line or provider artifact
- **THEN** the host allows the write and does not report a stage violation
