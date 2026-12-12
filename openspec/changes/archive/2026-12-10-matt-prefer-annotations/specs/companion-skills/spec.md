# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
