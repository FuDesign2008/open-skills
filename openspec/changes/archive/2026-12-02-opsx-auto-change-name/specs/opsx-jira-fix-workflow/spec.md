## ADDED Requirements

### Requirement: Change names SHALL auto-settle without a naming pause gate

`opsx-jira-fix-workflow` SHALL settle the OpenSpec change directory name without treating that name as a manual-mode pause gate. Prefer a user-supplied name when present; otherwise derive `fix-<jira-id-lower>-<short-topic>`, announce it, and create or reuse the draft without waiting solely for name confirmation. Manual Stage 1 SHALL NOT block deep analysis on name confirmation; Manual Stage 3 SHALL NOT re-confirm the change name when validating or completing artifacts.

#### Scenario: Manual mode new fix

- **WHEN** manual mode reads a Jira issue for a new fix and the user has not supplied a change name
- **THEN** the host derives `fix-<jira-id-lower>-<short-topic>`, announces it as settled, creates the draft change without a name-confirmation pause, and may enter Stage 2 on a continue lifecycle outcome

#### Scenario: Stage 3 does not re-gate on the name

- **WHEN** Stage 3 validates or completes artifacts for a change already settled or created in Stage 1
- **THEN** the host does not wait for the user to confirm the change name again

#### Scenario: Continue-fix ambiguity remains

- **WHEN** continuing a fix and multiple OpenSpec changes could match the Jira ID
- **THEN** the host asks exactly one question to disambiguate the existing change
- **AND** that question is locate-existing-change, not approval of a newly generated name
