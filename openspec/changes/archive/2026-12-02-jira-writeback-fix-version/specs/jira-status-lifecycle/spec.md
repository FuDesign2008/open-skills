## MODIFIED Requirements

### Requirement: Post-merge fixed transition SHALL follow the lifecycle decision

After the fix PR/MR is on the target branch, `jira-status-writeback` MUST discover whether a transition to「已修复」exists and then follow `decidePostMerge`. The lifecycle decide matrix (`decidePostMerge`, `scripts/decide.mjs`) MUST NOT accept Fix Version inputs; `lifecycleComplete` from lifecycle remains the **status-class** obligation only. Fix Version resolution, field write, and writeback-complete gating are owned by `jira-status-writeback`. `transition-fixed` leaves the lifecycle incomplete until `applyTransitionResult` receives boolean `true`. Any other result is a failed transition. A required transition that fails leaves the lifecycle incomplete, keeps the merge, and still posts the repair comment when the decision sets `comment` true (subject to assignee path and writeback gates). An issue assigned to someone else MUST NOT be transitioned, MUST NOT receive the repair comment, and MUST NOT receive `fixVersions` writes. 验证通过 and 关闭 MUST NOT be selected.

#### Scenario: Successful fixed transition

- **WHEN** the issue is assigned to the session user, a transition to「已修复」exists, `decidePostMerge` sets `transition: true`, and `jira-status-writeback` has satisfied its Fix Version hard gate
- **THEN** writeback applies that transition without a comment parameter and then posts the repair comment when `comment` is true

#### Scenario: Non-true transition result stays incomplete

- **WHEN** writeback passes any result other than boolean `true` into `applyTransitionResult` for `transition-fixed`
- **THEN** the outcome is `incomplete-transition`, the repair comment still posts when allowed, and the lifecycle stays incomplete

#### Scenario: Assignee mismatch after merge

- **WHEN** the merged fix's issue is not assigned to the session user
- **THEN** writeback does not transition, does not post the repair comment, does not write `fixVersions`, notifies the operator, and leaves the lifecycle incomplete

#### Scenario: Lifecycle does not own Fix Version inputs

- **WHEN** an implementer extends `decidePostMerge` signatures or matrices
- **THEN** Fix Version branch/version parameters are not added; matching stays in `jira-status-writeback`

#### Scenario: lifecycleComplete is status-class only

- **WHEN** `decidePostMerge` returns `status-satisfied` with `lifecycleComplete: true`
- **THEN** that flag means the status class obligation is met only; full post-merge writeback completeness still requires Fix Version handling in `jira-status-writeback`