# test-first-discipline Specification

## Purpose
Failing-test-first Iron Law for behavior-changing implementation.

## Requirements

### Requirement: test-first-discipline SHALL enforce failing-test-first for behavior changes

For work that changes production behavior (features, bug fixes, behavior-affecting refactors), after the companion prerequisite check passes, `test-first-discipline` MUST enforce failing-test-first by following Superpowers `test-driven-development` (write a failing test or equivalent automated failing check first, observe the failure in the current session, then write minimal production code to pass). If production code was written before a failing test was observed, the agent MUST delete that production code and restart from the failing test (no "keep as reference" / "adapt while writing tests"), consistent with the companion Iron Law.

#### Scenario: Red then green

- **WHEN** an agent implements a behavior change under this skill with the companion installed
- **THEN** it has already run and observed a failing test for that behavior before editing production code to make it pass

#### Scenario: Code-first is discarded

- **WHEN** production behavior code was written without a prior observed failing test
- **THEN** the agent deletes that production code and starts over from a failing test

### Requirement: test-first-discipline SHALL define explicit exceptions

The skill MUST list exceptions where failing-test-first does not apply unless the user asks otherwise: throwaway prototypes, generated code, pure configuration with no behavior under test, pure documentation, and **user-explicit skip** with a short recorded reason. Rationalizing "just this once" without an exception or user skip MUST NOT be allowed.

#### Scenario: Documented exception

- **WHEN** the change is pure documentation or the user explicitly skips test-first with a stated reason
- **THEN** the agent may proceed without a failing test first and records the exception/skip

#### Scenario: Unstated skip is forbidden

- **WHEN** the work is a normal behavior change and no exception applies
- **THEN** the agent MUST NOT skip the failing-test-first sequence

### Requirement: test-first-discipline SHALL stay distinct from test-suite-ensure

`test-first-discipline` owns **implementation order** (red before production code). `test-suite-ensure` owns **post-hoc** stack detection, scaffolding, and coverage generation/runs. Completing `test-suite-ensure` MUST NOT be described as satisfying test-first. Hosts that declare both MUST invoke test-first during behavior implementation and test-suite-ensure after (or for gaps), without collapsing the two.

#### Scenario: Post-hoc green is not test-first

- **WHEN** an agent only runs `test-suite-ensure` after implementing behavior code with no prior failing test
- **THEN** that path MUST NOT be reported as compliance with `test-first-discipline`

### Requirement: test-first-discipline skill identity SHALL avoid external name collisions

The skill directory and frontmatter `name` MUST be `test-first-discipline` (not `tdd` or `test-driven-development`). Body MUST be English; description MUST include Chinese triggers.

#### Scenario: Installable name is collision-free

- **WHEN** the skill is published in open-skills
- **THEN** its `name` is `test-first-discipline` and does not reuse `tdd` or `test-driven-development`

### Requirement: test-first-discipline SHALL hard-depend on companion test-driven-development

`test-first-discipline` MUST declare a strong frontmatter dependency on external Superpowers skill `test-driven-development` (directory / `name` MUST match). Before enforcing failing-test-first, it MUST verify that dependency. If missing, abort with install guidance and MUST NOT silently use an in-repo-only TDD copy. The repository MUST NOT vendor `skills/test-driven-development/`.

#### Scenario: Missing companion aborts

- **WHEN** an agent loads `test-first-discipline` and `test-driven-development` is not installed
- **THEN** the skill aborts with install guidance and does not proceed under a silent local-only TDD copy

#### Scenario: No vendored TDD tree

- **WHEN** this change is merged
- **THEN** there is no `skills/test-driven-development/` directory copying Superpowers content into open-skills

#### Scenario: Install guidance names the companion

- **WHEN** the companion is missing
- **THEN** abort text points at Superpowers install for skill `test-driven-development` (for example via `npx skills add` or `--with-superpowers`)

### Requirement: test-first-discipline SHALL thin-host companion methodology with in-repo overrides

When the companion is available, `test-first-discipline` MUST load and follow Superpowers `test-driven-development` for red–green–refactor. In-repo overrides MUST win for: identity name `test-first-discipline`; Chinese triggers in description; boundary vs `test-suite-ensure`; pure-documentation and user-explicit-skip exceptions. Host workflows MUST keep listing `test-first-discipline` in `dependencies`.

#### Scenario: Companion owns methodology loop

- **WHEN** `test-driven-development` is installed and a host invokes `test-first-discipline` for a behavior change
- **THEN** the agent follows the companion’s red–green–refactor rules subject to the in-repo overrides above

#### Scenario: Hosts keep in-repo dependency id

- **WHEN** `solve-workflow` or `opsx-solve-workflow` declares execution-stage test-first
- **THEN** frontmatter still lists `test-first-discipline`, not `test-driven-development`
