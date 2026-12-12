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

`docs/COMPANION_SKILLS.md` MUST publish a Prefer table with tiers **Strong**, **Wired**, and **Complementary**. **Wired** MUST include: `brainstorm-workflow` → `brainstorming`; **`test-first-discipline` → `test-driven-development`** (hard dependency / thin host); **`completion-evidence-discipline` → `verification-before-completion`** (hard dependency / thin host); **`feature-branch-closeout` → `finishing-a-development-branch`** (hard dependency / thin host). The Strong Prefer-only tier MUST NOT list `feature-branch-closeout` after this wrap (Strong MAY be empty when no Prefer-only Strong rows remain). Complementary mappings MUST include: `git-worktree-discipline` → `using-git-worktrees`; `analysis-core`, `runtime-evidence-debug`, `hybrid-debug`, `browser-debug-toolkit` → `systematic-debugging`; `runtime-verification-discipline` → `verification-before-completion`; `delivery-discipline` → `finishing-a-development-branch`; `solve-workflow` plan/execute phases → `writing-plans`, `executing-plans`, `subagent-driven-development`; `clarifying-question-discipline` → `brainstorming` one-question habit; `design-approval-gate` → `brainstorming` sectional approval. Complementary Prefer MUST NOT imply a frontmatter hard dependency on the companion. The same companion MAY appear under Wired for one in-repo skill and under Complementary for a different in-repo skill (dual Prefer); documentation MUST state ownership so agents do not collapse the two skills into one thin-wrap. In-repo `pr-code-review` MUST NOT be marked Prefer-away; it remains authoritative for merge review in this repository versus Superpowers review companions and Matt Pocock `code-review`.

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

#### Scenario: Empty Strong with Complementary dual-Prefer is valid

- **WHEN** Strong Prefer-only has no rows and Complementary lists `delivery-discipline` → `finishing-a-development-branch` while Wired lists `feature-branch-closeout` → the same companion
- **THEN** documentation treats that dual Prefer as valid: closeout remains the Wired thin host; delivery remains Complementary without a hard dependency on that companion

#### Scenario: Complementary Prefer does not hard-depend

- **WHEN** a reader follows a Complementary Prefer row such as `runtime-verification-discipline` → `verification-before-completion`
- **THEN** docs state that Complementary does not require the companion in frontmatter `dependencies` and does not authorize a new thin-wrap of that companion

#### Scenario: Dual Prefer finishing-a-development-branch ownership

- **WHEN** both Wired `feature-branch-closeout` and Complementary `delivery-discipline` Prefer `finishing-a-development-branch`
- **THEN** docs state that closeout owns the green-or-Pending gate, closeout menu, and merge handoff overrides, while delivery owns the need-delivery gate and PR/MR open or update

#### Scenario: Dual Prefer verification-before-completion orthogonality

- **WHEN** Wired `completion-evidence-discipline` and Complementary `runtime-verification-discipline` both Prefer `verification-before-completion`
- **THEN** docs state that completion-evidence remains the Wired evidence-before-claims host and runtime-verification remains the orthogonal WHERE/WHO/WHETHER environment-execution rule layer (Complementary, not hard-dependent)

### Requirement: Soft name collisions SHALL be documented without hard bans

`docs/COMPANION_SKILLS.md` MUST describe soft routing overlaps (e.g. similar names between in-repo and companion skills) as guidance for agents, not as repository-enforced skill renames or install-time blocks. Wave 1 MUST NOT introduce hard name-clash errors in the install helper solely from companion co-installation. Soft-collision notes that name Matt overlaps MUST align with the Matt secondary Prefer section and MUST NOT Prefer-away `pr-code-review`.

#### Scenario: Overlap is guidance only

- **WHEN** both in-repo `code-design-review` and companion `code-review` are installed
- **THEN** documentation explains routing intent without requiring deletion of either skill

#### Scenario: Soft collision points at Matt secondary Prefer

- **WHEN** soft-collision lists TDD, clarifying/grilling, debug/diagnosing, or code-review overlaps involving Matt skills
- **THEN** the reader can resolve primary vs secondary Prefer from the Matt secondary Prefer section without a hard install ban

### Requirement: Matt secondary Prefer SHALL document Superpowers-first routing

`docs/COMPANION_SKILLS.md` MUST publish a **Matt secondary Prefer** section for Matt `tdd`, `grilling`/`grill-me`, `diagnosing-bugs`, and do-not-Prefer-away `code-review`. When Superpowers and Matt overlap, Superpowers Prefer tiers win; Matt is secondary soft routing only. Matt MUST NOT enter Strong/Wired/Complementary for secondary routing alone, MUST NOT be vendored under `skills/`, and MUST NOT gain thin-wraps here. Listed overlap skills MUST have a matching `## Companion` note.

#### Scenario: pr-code-review not Prefer-away vs Matt code-review

- **WHEN** both in-repo `pr-code-review` and Matt `code-review` are installed
- **THEN** documentation states `pr-code-review` remains authoritative for merge review and MUST NOT be Prefer-away to Matt `code-review`

#### Scenario: Matt secondary Prefer under Superpowers-first

- **WHEN** both Superpowers `test-driven-development` and Matt `tdd` are installed beside `test-first-discipline`
- **THEN** documentation Prefers Superpowers Wired first and treats Matt `tdd` as secondary soft routing without a Matt thin-wrap

#### Scenario: Matt secondary Prefer documented for soft overlaps

- **WHEN** a reader opens the Matt secondary Prefer section
- **THEN** it documents routing for at least Matt `tdd`, `grilling`/`grill-me`, and `diagnosing-bugs` relative to the overlapping in-repo skills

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

### Requirement: Complementary dual-Prefer ownership SHALL be documented

When Prefer tables list the same companion under Wired for one in-repo skill and under Complementary for another, `docs/COMPANION_SKILLS.md` MUST document the ownership split (which skill owns hard-dep / thin-host behavior vs soft Prefer habits) and MUST state that the Complementary skill MUST NOT gain that companion in frontmatter `dependencies` solely because of the Prefer row.

#### Scenario: finishing dual-Prefer documented

- **WHEN** a maintainer reads Complementary guidance for `delivery-discipline` and Wired guidance for `feature-branch-closeout`
- **THEN** both the Prefer section and soft-collision notes identify closeout as menu/merge owner and delivery as need-delivery/PR owner for `finishing-a-development-branch`

#### Scenario: verification dual-Prefer documented

- **WHEN** a maintainer reads Complementary guidance for `runtime-verification-discipline` beside Wired `completion-evidence-discipline`
- **THEN** documentation states the Prefer of `verification-before-completion` is Complementary and orthogonal to the Wired completion-evidence thin host

### Requirement: Repository SHALL ship Prefer-companion lint and CI gate

The repository MUST provide `npm run lint:prefer-companion` backed by a Node script under `scripts/`, and a GitHub Actions workflow or job MUST run that lint on pull requests that touch Prefer sources (`docs/COMPANION_SKILLS.md`, related skills, or the lint script).

#### Scenario: Local lint script is invocable

- **WHEN** a maintainer runs `npm run lint:prefer-companion` at the repository root on a consistent tree
- **THEN** the command exits 0

#### Scenario: CI runs Prefer lint on Prefer-touching PRs

- **WHEN** a pull request changes Prefer sources
- **THEN** CI executes the Prefer-companion lint and fails the check on inconsistency
