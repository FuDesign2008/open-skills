# release-semver-validation Specification

## Purpose
TBD - created by archiving change feat-release-semver-validation. Update Purpose after archive.

## Requirements

### Requirement: Release creation SHALL reject non-canonical SemVer versions

`git-release-start` SHALL require the target version and the version token in the final release branch name to be canonical SemVer (no leading zeros in numeric identifiers). On a non-canonical value such as `8.3.01`, it SHALL stop before creating any branch, report the invalid value with the closest canonical suggestion, and continue only after the user confirms the canonical version. It SHALL NOT silently rewrite the version.

#### Scenario: Leading-zero version requested

- **WHEN** the requested version or branch version segment is `8.3.01`
- **THEN** start reports the invalid value and suggests `8.3.1`, and creates no branch until the user confirms

#### Scenario: Canonical version requested

- **WHEN** the requested version is `8.3.1`
- **THEN** start proceeds with the requested version

### Requirement: Release skills SHALL honor repository-local release conventions

`git-release-start` and `git-release-finish` SHALL read the target repository's root `AGENTS.md`, `CLAUDE.md`, release/contributing docs, and any project-specific release skill declared by the environment before creating branches or tags. Repository-local rules SHALL override generic defaults, including branch naming, manifest version bumps, pointer files, related-repository synchronization, and branch protection.

#### Scenario: Repository requires manifest version bump

- **WHEN** the repository's local instructions require bumping a version field and updating a pointer file on release branch creation
- **THEN** start performs those steps in addition to the generic flow

#### Scenario: Repository declares no extra rules

- **WHEN** no repository-local release conventions exist
- **THEN** the skill continues with its generic defaults

### Requirement: Release finish SHALL validate branch and tag SemVer versions

`git-release-finish` SHALL unconditionally validate SemVer before creating a tag. The release branch version token and the tag version SHALL be canonical SemVer and equal to each other. On a non-canonical value or mismatch, finish SHALL stop, report both values, and continue only after the user confirms.

#### Scenario: Leading-zero release branch

- **WHEN** the release branch is `release/8.3.01`
- **THEN** finish stops before tagging and suggests `release/8.3.1`

#### Scenario: Tag and branch disagree

- **WHEN** the release branch version is `8.3.1` and the chosen tag version is `8.3.0`
- **THEN** finish stops and reports both values

#### Scenario: Canonical and consistent

- **WHEN** the release branch version and the tag version are both `8.3.1`
- **THEN** finish proceeds to tag creation

### Requirement: Release finish SHALL check package manifest version consistency

When the repository root has a `package.json` with a `version` field, `git-release-finish` SHALL require it to be canonical SemVer and equal to the release version. On mismatch, finish SHALL stop, report the exact values, and continue only after the user confirms. It SHALL NOT silently pass or auto-edit the manifest.

#### Scenario: Manifest version mismatch

- **WHEN** the release version is `8.3.1` and root `package.json` `version` is `8.3.0`
- **THEN** finish stops, reports both values, and does not create a tag without user confirmation

#### Scenario: No package manifest

- **WHEN** the repository has no root `package.json` or no `version` field
- **THEN** finish skips the manifest consistency check and continues
