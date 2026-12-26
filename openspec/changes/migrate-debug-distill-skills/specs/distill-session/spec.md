# distill-session Specification

## Purpose

Provide a self-contained workflow for extracting implicit reasoning from model session traces, converting it into testable rules, and validating those rules before or after integrating them into a target skill.

## ADDED Requirements

### Requirement: Evidence-based implicit rule extraction

The skill SHALL compare concrete session behavior and failure traces, apply an attribution check separating causal actions from incidental habits, and output rules with observable trigger conditions and actions.

#### Scenario: Strong and weak sessions differ
- **WHEN** the user supplies traces or a sufficient description of strong and weak model behavior
- **THEN** the workflow identifies implicit checks, ordering choices, or avoided failure modes and states which differences are supported by evidence

### Requirement: Plausible rules must be tested causally

The skill SHALL reject longer or more polished prose as proof of effectiveness and require controlled comparisons that include both target failure cases and previously passing regression cases.

#### Scenario: A vague rule produces verbose answers
- **WHEN** a candidate rule changes answer length or style without fixing target failures or causing regressions
- **THEN** the workflow marks it unproven and rewrites or rejects it based on measured task outcomes

### Requirement: Integrate without target-skill bloat

The skill SHALL select an explicit target skill for each validated rule, consolidate duplicate guidance, and avoid hard-coded references to uninstalled or non-OS workflow skills.

#### Scenario: Many candidate rules span different domains
- **WHEN** extracted rules belong to different workflow types or duplicate existing guidance
- **THEN** the workflow integrates only supported non-duplicative rules into appropriate target skills and leaves unrelated skills unchanged

### Requirement: Revalidate in a weaker-model context

The skill SHALL re-run the original failing task and relevant prior passing cases after integration, reporting FIXED, REGRESSION, or unchanged status based on observed results.

#### Scenario: Target skill is updated
- **WHEN** validated rules are written into a target skill
- **THEN** the workflow runs post-update verification with a weaker model context or clearly labels that step as pending with the exact command and test case required
