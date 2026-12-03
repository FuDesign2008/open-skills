## ADDED Requirements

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