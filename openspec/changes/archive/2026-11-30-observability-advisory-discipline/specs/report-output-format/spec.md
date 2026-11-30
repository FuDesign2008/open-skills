## ADDED Requirements

### Requirement: `.omc` runtime state SHALL NOT require a report registry row

Skills whose only persisted outputs are runtime state under `<repo-root>/.omc/**` plus a configuration write-back line MUST be listed in the coverage whitelist with a recorded reason. They MUST NOT be required to register a report product. `.omc` runtime state is an excluded class under the coverage rule.

#### Scenario: Observability advisory is whitelisted

- **WHEN** the coverage test scans `observability-advisory-discipline`
- **THEN** it finds the skill in the whitelist with a recorded reason and does not require a registry row

#### Scenario: Runtime-state-only skill does not create a report row

- **WHEN** a skill writes only `.omc` runtime state and a preferences line
- **THEN** it is not forced to add a registry row for coverage
