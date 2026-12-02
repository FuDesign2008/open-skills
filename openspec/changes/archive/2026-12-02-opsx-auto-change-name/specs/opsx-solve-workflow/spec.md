## ADDED Requirements

### Requirement: Change names SHALL auto-settle without a naming pause gate

`opsx-solve-workflow` SHALL settle the OpenSpec change directory name without a naming pause gate. Prefer a user-supplied name when present; otherwise generate a kebab-case name, announce it, and continue into Stage 1. Manual mode SHALL NOT present a naming menu or wait solely for name confirmation. Creating the change via `openspec-new-change` remains gated on Stage 1 problem-understanding confirmation in manual mode; auto mode may create immediately after settling the name.

#### Scenario: Manual mode with a generated name

- **WHEN** manual mode starts a new change and the user has not supplied a change name
- **THEN** the host generates a kebab-case name, announces it as settled, and enters Stage 1 without waiting for name confirmation
- **AND** the change directory is created only after Stage 1 problem-understanding confirmation

#### Scenario: User-supplied name overrides generation

- **WHEN** the user supplies a change name in the trigger or a later message before creation
- **THEN** the host uses that name as the settled name and does not open a rename menu

#### Scenario: Name collision

- **WHEN** a change with the settled name already exists
- **THEN** the host follows `openspec-new-change` guardrails and suggests continuing that change
