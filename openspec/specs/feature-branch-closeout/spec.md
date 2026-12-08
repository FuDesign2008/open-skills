# feature-branch-closeout Specification

## Purpose
Post-verify feature-branch closeout menu; open/update PR delegates to delivery-discipline; merge delegates to merge-discipline.

## Requirements

### Requirement: feature-branch-closeout SHALL own the post-verify closeout menu

After verification is green (or each failing check is explicitly labeled Pending with required action), and after optional `delivery-discipline` when the host runs delivery first, `feature-branch-closeout` MUST present a closeout menu before claiming the branch work is finished. Minimum options: **open/update PR**, **merge** (into the protected target), **keep branch**, **continue development**. Hosts MAY add worktree cleanup or discard with explicit confirmation. The skill MUST NOT embed rebase/coverage/tip-pin steps — those remain in `merge-discipline`. The skill MUST NOT inline commit/push/PR-create steps — those remain in `delivery-discipline`.

#### Scenario: Menu after green verify

- **WHEN** verification has passed (or pendings are listed) and archive (if any) is done
- **THEN** the agent presents the closeout menu rather than silently ending or merging

#### Scenario: Keep skips merge-discipline

- **WHEN** the user chooses keep branch or continue development
- **THEN** the agent MUST NOT load merge-discipline Parts A–D for a merge

### Requirement: feature-branch-closeout SHALL delegate merge to merge-discipline

When the chosen option is merge (or the user later says merge), after companion prerequisite checks pass, the agent MUST load `merge-discipline` and run Parts A→B→R→C→D before executing the merge. feature-branch-closeout MUST NOT restate those parts inline. The companion’s local-merge menu option MUST NOT replace this path for protected-branch merges.

#### Scenario: Merge path loads merge-discipline

- **WHEN** closeout selects merge
- **THEN** `merge-discipline` is loaded and run end-to-end before `gh pr merge` / equivalent

#### Scenario: Companion local merge is not the protected path

- **WHEN** both the companion and `merge-discipline` are available and the user chooses merge into the protected target
- **THEN** execution follows `merge-discipline`, not the companion’s local merge-back option alone

### Requirement: feature-branch-closeout SHALL delegate open/update PR to delivery-discipline

When the chosen option is open/update PR, the agent MUST load `delivery-discipline` and follow it (need-delivery gate, commit if needed, create/refresh PR). feature-branch-closeout MUST NOT restate commit or PR-create steps inline.

#### Scenario: PR-only path loads delivery-discipline

- **WHEN** closeout selects open/update PR
- **THEN** `delivery-discipline` is loaded and run; merge-discipline is not started

### Requirement: feature-branch-closeout skill identity SHALL avoid external name collisions

The skill directory and frontmatter `name` MUST be `feature-branch-closeout` (not `finishing-a-development-branch`). Body MUST be English; description MUST include Chinese triggers.

#### Scenario: Collision-free name

- **WHEN** the skill is published in open-skills
- **THEN** its `name` is `feature-branch-closeout`

### Requirement: feature-branch-closeout SHALL compose with git-worktree-discipline for cleanup

When optional worktree/isolation cleanup is offered, `feature-branch-closeout` MUST treat destruction as composing with `git-worktree-discipline` (create/detect owned there; destroy offered here). It MUST NOT implement a full create-isolation flow inside closeout.

#### Scenario: Cleanup only

- **WHEN** closeout detects an isolation workspace from the change
- **THEN** it may offer remove/cleanup without creating a new isolation workspace

### Requirement: feature-branch-closeout SHALL hard-depend on companion finishing-a-development-branch

`feature-branch-closeout` MUST declare a strong frontmatter dependency on Superpowers `finishing-a-development-branch` (plus existing `merge-discipline` and `delivery-discipline`). Before the closeout menu, verify every dependency; if the companion is missing, abort with install guidance. MUST NOT vendor `skills/finishing-a-development-branch/`.

#### Scenario: Missing companion aborts

- **WHEN** an agent loads `feature-branch-closeout` and `finishing-a-development-branch` is not installed
- **THEN** the skill aborts with install guidance and does not proceed under a silent local-only companion copy

#### Scenario: No vendored finishing-a-development-branch tree

- **WHEN** this change is merged
- **THEN** there is no `skills/finishing-a-development-branch/` directory copying Superpowers content into open-skills

#### Scenario: Install guidance names the companion

- **WHEN** the companion is missing
- **THEN** abort text points at Superpowers install for skill `finishing-a-development-branch` (for example via `npx skills add` or `--with-superpowers`)

### Requirement: feature-branch-closeout SHALL thin-host companion habits with in-repo overrides

When the companion is available, closeout MAY use it for non-conflicting finish habits. In-repo overrides MUST win (identity, Chinese triggers, four-option menu, Merge→`merge-discipline`, PR→`delivery-discipline`, Continue/worktree cleanup). Hosts MUST keep listing `feature-branch-closeout` in `dependencies`.

#### Scenario: Companion habits subject to overrides

- **WHEN** `finishing-a-development-branch` is installed and a host invokes closeout
- **THEN** the agent may follow companion finish habits only where they do not conflict with the in-repo overrides above

#### Scenario: Hosts keep in-repo dependency id

- **WHEN** `solve-workflow` or `opsx-solve-workflow` declares stage-8 closeout
- **THEN** frontmatter still lists `feature-branch-closeout`, not `finishing-a-development-branch`

#### Scenario: Protected merge never uses companion local merge

- **WHEN** closeout selects merge into a protected target
- **THEN** the agent loads `merge-discipline` A→B→R→C→D and does not treat the companion’s “merge back locally” option as that path
