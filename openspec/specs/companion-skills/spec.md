# companion-skills Specification

## Purpose
Hybrid companion policy for open-skills: install curated Superpowers and Matt Pocock skills via `npx skills` (no vendoring), document Prefer/Wired mappings when in-repo skills overlap companions, and keep PDCA host graphs on stable in-repo skill ids.

## Requirements

### Requirement: Repository SHALL document authorized companion sources and exclusions

The repository MUST publish companion policy in `docs/COMPANION_SKILLS.md`. Authorized companion catalogs are **Superpowers** (`https://github.com/obra/superpowers.git`) and **Matt Pocock skills** (`mattpocock/skills` on the public skills/git host). **gstack** and other third-party companion catalogs MUST NOT be listed as in-scope companions for this program. The repository MUST NOT vendor companion skill source under `skills/`.

#### Scenario: Companion doc lists allowed sources only

- **WHEN** a reader opens `docs/COMPANION_SKILLS.md`
- **THEN** it documents Superpowers and Matt Pocock sources with public GitHub URLs and does not recommend gstack as a companion catalog

#### Scenario: No vendored companion trees

- **WHEN** the companion-skills-wave1 change is merged
- **THEN** there is no `skills/brainstorming/` or other directory that copies Superpowers or Matt Pocock skill bodies from upstream

### Requirement: Superpowers allowlist SHALL exclude using-superpowers

Documentation and install allowlists MUST include exactly these 14 Superpowers skill names: `brainstorming`, `diagnosing-superpowers`, `dispatching-parallel-agents`, `executing-plans`, `finishing-a-development-branch`, `receiving-code-review`, `requesting-code-review`, `subagent-driven-development`, `systematic-debugging`, `test-driven-development`, `using-git-worktrees`, `verification-before-completion`, `writing-plans`, `writing-skills`. The meta skill `using-superpowers` MUST NOT be in the default bundle allowlist.

#### Scenario: Allowlist count and exclusion

- **WHEN** an operator compares `COMPANION_SKILLS.md` to the install flag allowlist contract
- **THEN** both enumerate 14 skills and omit `using-superpowers`

### Requirement: Matt Pocock allowlist SHALL cover 27 named skills

Documentation and install allowlists MUST include exactly these Matt Pocock skills—engineering: `ask-matt`, `code-review`, `codebase-design`, `diagnosing-bugs`, `domain-modeling`, `grill-with-docs`, `implement`, `implement-spec`, `improve-codebase-architecture`, `pr`, `prototype`, `research`, `retro`, `setup-matt-pocock-skills`, `tdd`, `to-spec`, `to-tickets`, `triage`, `wayfinder`, `wizard`; productivity: `grill-me`, `grilling`, `handoff`, `teach`, `to-questionnaire`, `wait-what`, `writing-for-agents`. Misc or in-progress upstream skills MUST NOT be in the default bundle.

#### Scenario: Engineering and productivity sets are complete

- **WHEN** a maintainer counts Matt skills in `COMPANION_SKILLS.md`
- **THEN** the count is 27 and matches the engineering + productivity lists in the companion-skills change spec

### Requirement: Prefer annotations SHALL follow Superpowers-first mapping

`docs/COMPANION_SKILLS.md` MUST publish a Prefer table with tiers **Strong**, **Wired**, and **Complementary**. **Wired** MUST include: `brainstorm-workflow` → `brainstorming`; **`test-first-discipline` → `test-driven-development`** (hard dependency / thin host); **`completion-evidence-discipline` → `verification-before-completion`** (hard dependency / thin host); **`feature-branch-closeout` → `finishing-a-development-branch`** (hard dependency / thin host). The Strong Prefer-only tier MUST NOT list `feature-branch-closeout` after this wrap (Strong MAY be empty when no Prefer-only Strong rows remain). Complementary mappings MUST include: `git-worktree-discipline` → `using-git-worktrees`; `analysis-core`, `runtime-evidence-debug`, `hybrid-debug`, `browser-debug-toolkit` → `systematic-debugging`; `runtime-verification-discipline` → `verification-before-completion`; `delivery-discipline` → `finishing-a-development-branch`; `solve-workflow` plan/execute phases → `writing-plans`, `executing-plans`, `subagent-driven-development`; `clarifying-question-discipline` → `brainstorming` one-question habit; `design-approval-gate` → `brainstorming` sectional approval. In-repo `pr-code-review` MUST NOT be marked Prefer-away; it remains authoritative for merge review in this repository.

#### Scenario: pr-code-review stays authoritative

- **WHEN** the Prefer table is read for code review during merge
- **THEN** `pr-code-review` is not listed as superseded by companion `code-review` or `requesting-code-review`

#### Scenario: test-first is Wired not Prefer-only

- **WHEN** a reader checks the Prefer table for TDD
- **THEN** `test-first-discipline` appears under Wired (hard-dependent on `test-driven-development`), not as Prefer-only Strong

#### Scenario: completion-evidence is Wired not Prefer-only

- **WHEN** a reader checks the Prefer table for completion evidence
- **THEN** `completion-evidence-discipline` appears under Wired (hard-dependent on `verification-before-completion`), not as Prefer-only Strong

#### Scenario: feature-branch-closeout is Wired not Prefer-only

- **WHEN** a reader checks the Prefer table for branch closeout
- **THEN** `feature-branch-closeout` appears under Wired (hard-dependent on `finishing-a-development-branch`), not as Prefer-only Strong

#### Scenario: Strong Prefer rows are documented

- **WHEN** a reader checks the Strong Prefer-only tier after closeout is thin-wrapped
- **THEN** `feature-branch-closeout` is absent from Strong Prefer-only (it is Wired instead), and `delivery-discipline` remains Complementary for `finishing-a-development-branch`

### Requirement: Soft name collisions SHALL be documented without hard bans

`docs/COMPANION_SKILLS.md` MUST describe soft routing overlaps (e.g. similar names between in-repo and companion skills) as guidance for agents, not as repository-enforced skill renames or install-time blocks. Wave 1 MUST NOT introduce hard name-clash errors in the install helper solely from companion co-installation.

#### Scenario: Overlap is guidance only

- **WHEN** both in-repo `code-design-review` and companion `code-review` are installed
- **THEN** documentation explains routing intent without requiring deletion of either skill

### Requirement: Wave 1 SHALL not change PDCA host dependency graphs

Wave 1 companion work MUST NOT modify frontmatter `dependencies` on `solve-workflow`, `opsx-solve-workflow`, `jira-fix-workflow`, `opsx-jira-fix-workflow`, or `goal-driven-*` hosts to add companion skills. `brainstorm-workflow` remains the documented thin host that already strong-depends on external `brainstorming` and in-repo `solve-workflow`.

#### Scenario: Solve-workflow deps unchanged in wave 1

- **WHEN** wave 1 companion-skills documentation and specs merge
- **THEN** `solve-workflow` frontmatter `dependencies` does not gain Superpowers or Matt Pocock skill names solely due to wave 1

### Requirement: Install documentation SHALL link companion policy

`README.md` install section and `docs/INSTALL.md` MUST link to `docs/COMPANION_SKILLS.md` with a brief description of optional companion bundles.

#### Scenario: Install paths reference companions

- **WHEN** a user follows README or INSTALL install instructions
- **THEN** they can navigate to companion install and Prefer guidance in one hop
