# install-skills Specification

## Purpose
Global skill install helper: full installs prune manifest-claimed stale skills, and by default refresh the Claude Code user-global role package unless `--no-roles`.

## Requirements

### Requirement: Full installs SHALL prune manifest-claimed stale skills

After a successful full install (`--skill '*'`), `scripts/install-skills.mjs` MUST remove from every existing global skill root the directories claimed in the previous `.open-skills-manifest.json` but absent from the current repo skill set, then overwrite the manifest with the current set. Pruning MUST NOT run when the `skills add` step failed.

#### Scenario: Breaking removal self-heals on next full install

- **WHEN** a skill is deleted from the repo and a user runs a full install
- **THEN** the skill's directory is removed from the global roots the manifest attributed it to, and the manifest reflects the new claim

### Requirement: Skill prune SHALL spare foreign and partial installs

The install helper MUST NOT remove any directory the manifest never claimed (foreign skills). Partial installs (`--skill <name>`) and `--no-prune` MUST skip both pruning and manifest overwrite.

#### Scenario: Foreign skill survives

- **WHEN** a global root contains a skill installed from another source that shares no manifest claim
- **THEN** a full install leaves that directory untouched

#### Scenario: Partial install does not misjudge

- **WHEN** the script runs with `--skill solve-workflow` while the manifest claims 56 skills
- **THEN** no pruning happens and the manifest keeps its previous content

### Requirement: Successful skill installs SHALL refresh roles by default

After a successful skills install, `scripts/install-skills.mjs` MUST invoke role install (`installRoles` / `scripts/install-roles.mjs`) unless `--no-roles` is set. When role install runs, role prune MUST follow the same `--no-prune` flag for that run. Role install MUST NOT run when the skills install step failed.

#### Scenario: Default skill install refreshes roles

- **WHEN** the user runs a successful default `install-skills.mjs` without `--no-roles`
- **THEN** role files are copied from the repo `.claude/agents/` tree per the role manifest rules

#### Scenario: Skill install skips roles with flag

- **WHEN** the user runs `install-skills.mjs` with `--no-roles` and skills install succeeds
- **THEN** no role copy or role manifest update runs

### Requirement: Install helper SHALL support optional Superpowers bundle flag

`scripts/install-skills.mjs` MUST accept `--with-superpowers`. When set, after the normal open-skills install path runs (or in the same invocation per implementation), the helper MUST install only the 14 Superpowers skills listed in the `companion-skills` spec from source `https://github.com/obra/superpowers.git` using the skills CLI, without copying skill trees into this repository. The flag MUST be optional and MUST NOT be required for default open-skills installation.

#### Scenario: Superpowers flag installs allowlisted skills only

- **WHEN** a user runs `node scripts/install-skills.mjs --with-superpowers` with network access and a supported agent
- **THEN** the skills CLI receives the Superpowers source and restricts installation to the 14-name allowlist excluding `using-superpowers`

#### Scenario: Default install unchanged without flag

- **WHEN** a user runs `node scripts/install-skills.mjs` without `--with-superpowers`
- **THEN** behavior matches the pre-companion-wave contract (open-skills only)

### Requirement: Install helper SHALL support optional Matt Pocock bundle flag

`scripts/install-skills.mjs` MUST accept `--with-mattpocock`. When set, the helper MUST install only the 27 Matt Pocock skills listed in the `companion-skills` spec from source `mattpocock/skills` via the skills CLI. The flag MUST be optional and composable with `--with-superpowers` unless documented otherwise in `docs/COMPANION_SKILLS.md`.

#### Scenario: Matt flag installs 27 skills

- **WHEN** a user runs `node scripts/install-skills.mjs --with-mattpocock`
- **THEN** exactly the documented engineering and productivity skill names are requested from the Matt Pocock source

### Requirement: Companion flags SHALL document manual npx equivalents

`docs/COMPANION_SKILLS.md` MUST document equivalent manual `npx skills add` commands for each source so users who skip the helper can install the same allowlists. Marketplace or IDE plugin installs MAY be noted as optional where they provide hooks or UX that `npx skills` lacks, without making plugins mandatory.

#### Scenario: Manual install documented

- **WHEN** a reader needs to install Superpowers without the helper script
- **THEN** `COMPANION_SKILLS.md` shows a public-GitHub-based `npx skills add` example aligned with the allowlist

### Requirement: Companion install failures SHALL not corrupt open-skills manifest

If companion installation fails, the helper MUST exit non-zero and MUST NOT mark open-skills skills as successfully installed when they were not, nor update prune/manifest state inconsistently. Failures MUST surface actionable stderr consistent with existing install-helper failure contracts.

#### Scenario: Superpowers clone failure

- **WHEN** `--with-superpowers` is set and the skills CLI reports a clone or install failure
- **THEN** the helper exits non-zero and does not claim a successful companion bundle install
