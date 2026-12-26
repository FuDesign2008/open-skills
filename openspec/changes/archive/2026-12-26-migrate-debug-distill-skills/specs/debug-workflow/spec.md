# debug-workflow Specification

## Purpose

Provide a self-contained, evidence-gated debugging workflow for non-trivial software defects that remains executable without installing another debugging or workflow skill.

## ADDED Requirements

### Requirement: Root-cause evidence before repair

The skill SHALL establish a reproduction or an equally precise static causal trace, state falsifiable hypotheses, and require evidence identifying the root cause before prescribing a code fix.

#### Scenario: Repeated parameter patches have not worked
- **WHEN** a user reports repeated failed fixes for a non-trivial bug
- **THEN** the workflow stops accumulating patches, traces where the observed behavior first diverges, and ranks hypotheses by falsifiable evidence

#### Scenario: Static code already proves the defect
- **WHEN** the defective path and mismatch can be proven directly from code and contract evidence without runtime logs
- **THEN** the workflow may proceed without forcing the user to add runtime logging

### Requirement: Bounded hypothesis recovery

The skill SHALL change hypothesis direction after two failed fix cycles on the same hypothesis and stop edit cycles for reassessment or rollback after three cumulative failed fix cycles.

#### Scenario: Fixes fail repeatedly
- **WHEN** two fix attempts on the same hypothesis fail verification or three cumulative fix cycles fail
- **THEN** the workflow explicitly triggers the corresponding hypothesis change or stop-and-reassess gate rather than trying another guess

### Requirement: Minimal non-masking repair and verification

The skill SHALL select the smallest change that removes the proven root cause without suppressing symptoms, and verify the original failure, at least two adjacent cases, relevant tests, and affected callers.

#### Scenario: Root cause is proven
- **WHEN** a minimal repair is proposed after evidence collection
- **THEN** the workflow verifies original and adjacent scenarios plus relevant regression checks before declaring completion

### Requirement: Self-contained execution and explicit boundaries

The skill SHALL operate without required companion skills, use platform-neutral instructions, and direct trivial single-step changes or broad feature delivery to more appropriate flows.

#### Scenario: Simple typo is requested
- **WHEN** the user asks for a direct typo correction or similarly simple single-step change
- **THEN** the workflow does not impose the full debugging protocol
