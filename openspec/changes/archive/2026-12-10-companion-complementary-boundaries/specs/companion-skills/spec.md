# Spec Delta

## MODIFIED Requirements

### Requirement: Prefer annotations SHALL follow Superpowers-first mapping

`docs/COMPANION_SKILLS.md` MUST publish a Prefer table with tiers **Strong**, **Wired**, and **Complementary**. **Wired** MUST include: `brainstorm-workflow` → `brainstorming`; **`test-first-discipline` → `test-driven-development`** (hard dependency / thin host); **`completion-evidence-discipline` → `verification-before-completion`** (hard dependency / thin host); **`feature-branch-closeout` → `finishing-a-development-branch`** (hard dependency / thin host). The Strong Prefer-only tier MUST NOT list `feature-branch-closeout` after this wrap (Strong MAY be empty when no Prefer-only Strong rows remain). Complementary mappings MUST include: `git-worktree-discipline` → `using-git-worktrees`; `analysis-core`, `runtime-evidence-debug`, `hybrid-debug`, `browser-debug-toolkit` → `systematic-debugging`; `runtime-verification-discipline` → `verification-before-completion`; `delivery-discipline` → `finishing-a-development-branch`; `solve-workflow` plan/execute phases → `writing-plans`, `executing-plans`, `subagent-driven-development`; `clarifying-question-discipline` → `brainstorming` one-question habit; `design-approval-gate` → `brainstorming` sectional approval. Complementary Prefer MUST NOT imply a frontmatter hard dependency on the companion. The same companion MAY appear under Wired for one in-repo skill and under Complementary for a different in-repo skill (dual Prefer); documentation MUST state ownership so agents do not collapse the two skills into one thin-wrap. In-repo `pr-code-review` MUST NOT be marked Prefer-away; it remains authoritative for merge review in this repository.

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

## ADDED Requirements

### Requirement: Complementary dual-Prefer ownership SHALL be documented

When Prefer tables list the same companion under Wired for one in-repo skill and under Complementary for another, `docs/COMPANION_SKILLS.md` MUST document the ownership split (which skill owns hard-dep / thin-host behavior vs soft Prefer habits) and MUST state that the Complementary skill MUST NOT gain that companion in frontmatter `dependencies` solely because of the Prefer row.

#### Scenario: finishing dual-Prefer documented

- **WHEN** a maintainer reads Complementary guidance for `delivery-discipline` and Wired guidance for `feature-branch-closeout`
- **THEN** both the Prefer section and soft-collision notes identify closeout as menu/merge owner and delivery as need-delivery/PR owner for `finishing-a-development-branch`

#### Scenario: verification dual-Prefer documented

- **WHEN** a maintainer reads Complementary guidance for `runtime-verification-discipline` beside Wired `completion-evidence-discipline`
- **THEN** documentation states the Prefer of `verification-before-completion` is Complementary and orthogonal to the Wired completion-evidence thin host
