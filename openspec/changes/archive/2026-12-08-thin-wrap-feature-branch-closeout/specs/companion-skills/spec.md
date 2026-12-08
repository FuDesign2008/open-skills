## MODIFIED Requirements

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
