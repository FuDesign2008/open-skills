# Spec Delta

## ADDED Requirements

### Requirement: Prefer table SHALL stay consistent with Wired hard dependencies

Every Wired Prefer row in `docs/COMPANION_SKILLS.md` MUST map an in-repo skill to a companion that appears in that skill's frontmatter `dependencies`. A Strong Prefer-only row MUST name an existing in-repo skill that is not also listed as Wired for the same companion.

#### Scenario: Wired row matches frontmatter

- **WHEN** the Prefer Wired table lists `test-first-discipline` → `test-driven-development`
- **THEN** `skills/test-first-discipline/SKILL.md` frontmatter `dependencies` includes `test-driven-development`

#### Scenario: Strong Prefer-only is not Wired or missing

- **WHEN** the Prefer Strong Prefer-only table lists an in-repo skill → companion pair
- **THEN** that skill directory exists and the pair is not also present under Wired

### Requirement: Companion hard dependencies SHALL appear in Prefer tables

When an in-repo skill frontmatter `dependencies` entry names a Superpowers or Matt Pocock allowlist companion, that skill→companion relationship MUST appear under Prefer Wired, Strong, or Complementary in `docs/COMPANION_SKILLS.md` as appropriate for the dependency strength.

#### Scenario: Hard-dep companion is Prefer-listed

- **WHEN** `skills/completion-evidence-discipline/SKILL.md` depends on `verification-before-completion`
- **THEN** Prefer tables include that skill→companion mapping (Wired for hard dependency)

### Requirement: Prefer Complementary soft checks SHALL not require hard dependencies

Complementary Prefer rows MUST NOT require the companion in frontmatter `dependencies`. The consistency lint MUST require a `## Companion` section in the named in-repo skill(s) and MUST NOT fail solely because Complementary companions are absent from `dependencies`.

#### Scenario: Complementary without hard-dep passes dependency rule

- **WHEN** Prefer Complementary lists `git-worktree-discipline` → `using-git-worktrees` and the skill has a Companion section without that companion in `dependencies`
- **THEN** the Prefer consistency lint does not fail for a missing hard dependency on that companion

#### Scenario: Complementary missing Companion section fails

- **WHEN** Prefer Complementary lists an in-repo skill that has no `## Companion` heading in its `SKILL.md`
- **THEN** the Prefer consistency lint fails for that skill

### Requirement: Repository SHALL ship Prefer-companion lint and CI gate

The repository MUST provide `npm run lint:prefer-companion` backed by a Node script under `scripts/`, and a GitHub Actions workflow or job MUST run that lint on pull requests that touch Prefer sources (`docs/COMPANION_SKILLS.md`, related skills, or the lint script).

#### Scenario: Local lint script is invocable

- **WHEN** a maintainer runs `npm run lint:prefer-companion` at the repository root on a consistent tree
- **THEN** the command exits 0

#### Scenario: CI runs Prefer lint on Prefer-touching PRs

- **WHEN** a pull request changes Prefer sources
- **THEN** CI executes the Prefer-companion lint and fails the check on inconsistency
