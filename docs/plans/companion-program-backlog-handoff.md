# Companion Program Backlog — Handoff Plan

> **Audience:** executing AI Agent (unattended) + later verifier Agent  
> **Repo:** `FuDesign2008/open-skills` (local often `open-skills-2`)  
> **Baseline:** `main` @ **v3.53.0** (post `#377` closeout thin-wrap; Strong Prefer-only empty)  
> **Orchestration:** `goal-driven-queue` + **`Stage-exit policy: ai-proxy`** + **`git-worktree-discipline`** (`worktree-gate: always`)  
> **Grill freeze date:** 2026-12-10  
> **This document is the frozen intake.** Do not re-grill. Do not expand scope. Merge to protected branches is **human-only**.

---

## 1. Destination (success picture)

Companion program **Strong track is done**. This backlog **closes the remaining companion work** that was deferred:

1. Wave1 **4.2 dual-flag install smoke** is executed and the archived checkbox is marked done with evidence.  
2. **Prefer ↔ skill consistency** is machine-checked (`lint:prefer-companion`) and gated in CI.  
3. **Complementary** rows stay Prefer-only; docs state clear boundaries vs Wired (especially shared companions).  
4. **Matt Prefer** overlaps are documented (table + skill Companion notes) without vendoring or `*` install.  
5. Four cards produce PRs; **no card merges itself**. Human merges; verifier Agent later checks DoD.

---

## 2. Frozen decisions (grill — do not reopen)

| ID | Decision |
|----|----------|
| F1 | Include: P0 smoke-4.2, P1 prefer-lint-ci, P2 complementary-boundary-docs, P3 matt-prefer-docs |
| F2 | Prefer-lint: **script + `npm run lint:prefer-companion` + CI** |
| F3 | Complementary: **boundary docs only** — **no** hard thin-wrap of `delivery-discipline` / `runtime-verification-discipline` / debug family this plan |
| F4 | Exclude: gstack; host dependency-id renames; default-install `using-superpowers`; wholesale Complementary → Wired |
| F5 | Queue: **multiple cards**, non-overlapping `Modules`; Engine per card below; concurrency recommended **2** (worktree isolation mandatory); all cards `Stage-exit policy: ai-proxy` |
| F6 | Merge / protected branch / outcome acceptance: **human-only** (proxy tickets + parks) |
| F7 | Verifier: separate Agent (this planner) only when human says「验收」; executor must not self-declare Verification: verified |

---

## 3. Current facts (executor must re-verify on start)

- Prefer Strong: empty (text note only).  
- Wired: `brainstorm-workflow`→`brainstorming`; `test-first-discipline`→`test-driven-development`; `completion-evidence-discipline`→`verification-before-completion`; `feature-branch-closeout`→`finishing-a-development-branch`.  
- Complementary still Prefer: `runtime-verification-discipline`→`verification-before-completion`; `delivery-discipline`→`finishing-a-development-branch`; plus worktree/debug/plan/clarify/design-approval rows in `docs/COMPANION_SKILLS.md`.  
- Wave1 archive task **4.2 still `[ ]`**: `openspec/changes/archive/2026-12-04-companion-skills-wave1/tasks.md`.  
- No Prefer-lint script/CI today (`lint:skill-description`, `lint:deid` exist).  
- Install flags: `scripts/install-skills.mjs` `--with-superpowers` / `--with-mattpocock`.  
- AGENTS: `coverage-gate: never`; `pr-review-gate: non-code-light`; `worktree-gate: always`.  
- Iron laws: English skill bodies + Chinese triggers; description ≤1024 single-line quoted; no platform tool enumeration; no vendoring companions under `skills/`; opsx for behavioral contracts; `npm run lint:deid` / description lint on commit.

---

## 4. Queue bootstrap (executor — Stage 1)

1. Load `goal-driven-queue` + `ai-proxy-discipline` + `git-worktree-discipline`.  
2. Mint / bind `queue-id` for **that** conversation (do not steal another chat’s drawer).  
3. Write `config`:

```markdown
- Concurrency: 2
- Isolation: worktree
- Max-tasks: 4
- Wall-clock: 8h
```

4. Copy the four cards below into `.goal-driven/queues/<queue-id>/`.  
5. Set each card `Approved:` to the grill confirm line, e.g. `grill confirm 2026-12-10 companion-program-backlog-handoff`.  
6. **Do not start consumption until cards + config exist.** Human or executor may then「跑队列」.  
7. Every child: create/reuse Git worktree **before** first non-trivial write; branch `feat/<card-slug>`.

### Counterpart charter (all cards)

```
## Counterpart charter
- Delegation basis: grill freeze docs/plans/companion-program-backlog-handoff.md + Stage-exit policy ai-proxy
- Bounded: intake answers grounded in this plan / approach picks among pre-approved options / checkpoint verdicts (may reject) / bounded pre-authorization within card Goal Condition / continue-stop of original card scope
- Reserved (human-only, ticket + park): irreversible actions; over-budget; protected-branch merges; outcome acceptance; design-approval high-impact scope changes; expanding into excluded F4 items
- Checkpoints: batch approval if any; per-card pre-execution approval; completion-report check; conflict re-adjudication
- Budget: per-card Estimate + queue Wall-clock; each proxy invocation counts against budget
```

---

## 5. Task cards (copy verbatim into queue)

### Card A — `smoke-companion-install-4.2`

```markdown
# Goal: Prove dual-flag companion install on a clean skills dir and close Wave1 task 4.2

- Status: pending
- Priority: P0
- Engine: goal-driven-workflow
- Certainty/Difficulty: high-certainty/low-cost
- Waits-on: none
- Reusable: yes
- Modules: openspec/changes/archive/2026-12-04-companion-skills-wave1/tasks.md, docs/COMPANION_SKILLS.md
- Traceability: none
- Stage-exit policy: ai-proxy
- Estimate: ~1h
- Created: 2026-12-10
- Approved: grill confirm 2026-12-10 companion-program-backlog-handoff

## Goal Condition
Run install smoke with **both** `--with-superpowers` and `--with-mattpocock` (together or sequenced per `scripts/install-skills.mjs` docs) against a **clean** agent skills directory (empty or throwaway temp home/`SKILLS` dir — do not destroy the operator’s real global skills without an isolated HOME/prefix). Record: commands, exit codes, counts of installed allowlisted skills (Superpowers 14 excl. using-superpowers; Matt 27), and any failures. Mark `[x]` on archive task 4.2 with a one-line evidence pointer (path to smoke notes in PR or under `docs/` short section). Stop after 90 minutes or 40 turns. Proven by: checked box + smoke evidence in the PR diff.

## Frozen Decisions (intake)
- Chosen approach: isolated temp skills dir + `node scripts/install-skills.mjs` flags; document results; tick 4.2
- Resolved tickets: F1 P0 included; no new CI required for smoke
- Deferred tickets: Prefer-lint → card prefer-lint-ci
- Initial assumptions: install script flags still match COMPANION_SKILLS allowlists — impact if wrong: fix docs/script in a follow-up commit on same branch if smoke reveals drift (still in Modules)
- Pre-launch self-review: pass

## Constraints
- Must not vendor companions into `skills/`
- Must not delete operator’s real `~/.claude/skills` without isolation
- Must not implement Prefer-lint or Matt Prefer in this card
- Must not merge to main

## Decisions I Made for You
- Use throwaway/isolated skills target rather than wiping the developer machine — impact: low

## Acceptance Summary
(engine fills)

- Verification: awaiting
```

### Card B — `prefer-lint-ci`

```markdown
# Goal: Add Prefer-companion consistency lint and CI gate

- Status: pending
- Priority: P1
- Engine: opsx-solve-workflow
- Certainty/Difficulty: uncertain
- Waits-on: none
- Reusable: no
- Modules: scripts/, package.json, .github/workflows/, docs/COMPANION_SKILLS.md, openspec/specs/companion-skills/
- Traceability: openspec/prefer-companion-lint (name may be adjusted by opsx; keep kebab-case)
- Stage-exit policy: ai-proxy
- Estimate: ~2h
- Created: 2026-12-10
- Approved: grill confirm 2026-12-10 companion-program-backlog-handoff

## Goal Condition
Ship a Node lint (`scripts/lint-prefer-companion.mjs` or equivalent) that fails when: (1) Wired Prefer table rows lack matching frontmatter `dependencies` on the in-repo skill; (2) Strong Prefer-only claims a row that is actually Wired or missing; (3) a skill declares a Superpowers/Matt companion hard-dep that is absent from the Prefer table Wired/Strong/Complementary as appropriate. Wire `npm run lint:prefer-companion`. Add CI job (new workflow or extend existing verify) on PRs touching Prefer sources. OpenSpec change archived on the same tip as implementation. Stop after 3 hours or 80 turns. Proven by: local lint exit 0 on main-shaped tree; CI config present; `openspec validate <change> --strict` green; PR open.

## Frozen Decisions (intake)
- Chosen approach: opsx proposal→specs→design→tasks→implement; parse Prefer markdown table + scan skills/*/SKILL.md Companion/dependencies
- Resolved tickets: F2 full script+CI; F4 no host id renames
- Deferred tickets: auto-fixing Prefer text — lint only reports
- Initial assumptions: Prefer table stays in COMPANION_SKILLS.md as source of truth — impact if wrong: still lint that file
- Pre-launch self-review: pass

## Constraints
- Do not thin-wrap Complementary skills
- Do not change PDCA host dependency graphs except if a Wired row is currently inconsistent (fix to match table — report in PR)
- Description/deid lints must still pass
- Must not merge to main

## Decisions I Made for You
- Soft Prefer Complementary rows: warn or require Companion section presence, not hard `dependencies` — impact: medium (document in design.md)

## Acceptance Summary
(engine fills)

- Verification: awaiting
```

### Card C — `complementary-boundary-docs`

```markdown
# Goal: Document Complementary Prefer boundaries vs Wired companions

- Status: pending
- Priority: P1
- Engine: opsx-solve-workflow
- Certainty/Difficulty: high-certainty/low-cost
- Waits-on: none
- Reusable: no
- Modules: docs/COMPANION_SKILLS.md, openspec/specs/companion-skills/, skills/delivery-discipline/SKILL.md, skills/runtime-verification-discipline/SKILL.md
- Traceability: openspec/companion-complementary-boundaries
- Stage-exit policy: ai-proxy
- Estimate: ~1h
- Created: 2026-12-10
- Approved: grill confirm 2026-12-10 companion-program-backlog-handoff

## Goal Condition
Update companion docs (and Companion blurb on named skills if needed) so agents know: Complementary Prefer does **not** hard-depend; `delivery-discipline` and `feature-branch-closeout` may both Prefer `finishing-a-development-branch` but closeout owns menu/merge overrides and delivery owns need-delivery/PR; `runtime-verification-discipline` Prefer of `verification-before-completion` stays orthogonal to Wired `completion-evidence-discipline`. Sync `companion-skills` spec if requirement text must mention empty Strong + Complementary dual-Prefer of same companion. No new thin-wrap. Stop after 90 minutes or 40 turns. Proven by: doc/spec diff + validate; PR open.

## Frozen Decisions (intake)
- Chosen approach: docs + optional thin Companion prose; opsx if spec changes
- Resolved tickets: F3 no hard wrap
- Deferred tickets: future delivery thin-wrap
- Initial assumptions: dual Prefer of same companion is intentional — document, don’t remove Complementary rows
- Pre-launch self-review: pass

## Constraints
- Must not add finishing-a-development-branch / verification-before-completion to delivery or runtime-verification frontmatter dependencies
- Must not merge to main

## Decisions I Made for You
(none)

## Acceptance Summary
(engine fills)

- Verification: awaiting
```

### Card D — `matt-prefer-docs`

```markdown
# Goal: Add Matt Pocock Prefer annotations for documented overlaps

- Status: pending
- Priority: P2
- Engine: opsx-solve-workflow
- Certainty/Difficulty: uncertain
- Waits-on: none
- Reusable: no
- Modules: docs/COMPANION_SKILLS.md, openspec/specs/companion-skills/, skills/
- Traceability: openspec/matt-prefer-annotations
- Stage-exit policy: ai-proxy
- Estimate: >2h
- Created: 2026-12-10
- Approved: grill confirm 2026-12-10 companion-program-backlog-handoff

## Goal Condition
Extend Prefer documentation for **Matt** overlaps listed in COMPANION_SKILLS soft-collision / engineering lists (e.g. tdd, code-review, grilling/grill-me, diagnosing-bugs) with an explicit Prefer tier or “do not Prefer-away” note consistent with Superpowers-first policy. Add `## Companion` (or Matt subsection) only on in-repo skills that truly overlap — do not Prefer-away `pr-code-review`. Update allowlist narrative if needed. Still: named `--skill` install only; no vendoring; no host graph renames. Stop after 3 hours or 80 turns. Proven by: Prefer table/Matt section + skill annotations + openspec archive on tip; `lint:skill-description` / deid clean; PR open.

## Frozen Decisions (intake)
- Chosen approach: Superpowers-first remains; Matt is secondary Prefer where both exist; document routing
- Resolved tickets: F1 includes P3; F4 no gstack / no *
- Deferred tickets: Matt hard thin-wraps
- Initial assumptions: overlap set is the soft-collision list + obvious name collisions — impact if incomplete: note residual in PR for human
- Pre-launch self-review: pass

## Constraints
- Must not add Matt skills under `skills/`
- Must not mark pr-code-review Prefer-away
- If prefer-lint-ci already merged, new annotations must pass lint; if parallel, coordinate Modules — prefer sequencing after prefer-lint-ci when both touch Prefer table hard (see §6)
- Must not merge to main

## Decisions I Made for You
- Prefer sequencing after prefer-lint-ci when Concurrency would collide on `docs/COMPANION_SKILLS.md` — impact: medium; set Waits-on if queue admits both overlapping

## Acceptance Summary
(engine fills)

- Verification: awaiting
```

---

## 6. Consumption order & conflict rules

| Order | Card | Notes |
|-------|------|--------|
| 1 | `smoke-companion-install-4.2` | P0; Modules barely overlap; can run parallel with B if careful |
| 2 | `prefer-lint-ci` | Owns Prefer machine contract |
| 3 | `complementary-boundary-docs` | May touch COMPANION_SKILLS — **Waits-on prefer-lint-ci** if that PR not yet merged, OR serialize; do not dual-edit same file in two worktrees without rebase discipline |
| 4 | `matt-prefer-docs` | **Waits-on: prefer-lint-ci** recommended; also rebase onto complementary-boundary if both edit Prefer docs |

**Modules overlap policy:** queue concurrent admission must treat `docs/COMPANION_SKILLS.md` and `openspec/specs/companion-skills/` as exclusive — only one in-flight card may list them. Executor should set:

- `complementary-boundary-docs` → `Waits-on: prefer-lint-ci`  
- `matt-prefer-docs` → `Waits-on: complementary-boundary-docs`  

(smoke has no wait.)

---

## 7. Per-card Definition of Done

### smoke-companion-install-4.2
- [ ] Isolated clean dir smoke commands + exit 0 (or documented partial with Pending exact action)  
- [ ] Archive `tasks.md` 4.2 → `[x]` with evidence pointer  
- [ ] PR open; CI green; **not merged by agent**

### prefer-lint-ci
- [ ] Lint script + npm script  
- [ ] CI workflow runs lint on PR  
- [ ] OpenSpec change archived on same tip  
- [ ] `openspec validate <change> --strict`  
- [ ] PR open; **not merged by agent**

### complementary-boundary-docs
- [ ] Docs (and skill blurbs if needed) state Complementary ≠ hard-dep; dual-Prefer boundaries clear  
- [ ] Spec synced if required; validate  
- [ ] PR open; **not merged by agent**

### matt-prefer-docs
- [ ] Matt Prefer section/rows + skill Companion notes for real overlaps  
- [ ] `pr-code-review` still not Prefer-away  
- [ ] OpenSpec archived; lints clean  
- [ ] PR open; **not merged by agent**

---

## 8. Forbidden (all cards)

- `gh pr merge` / merge to `main` / force-push protected branches  
- Vendoring Superpowers or Matt into `skills/`  
- Installing gstack as companion  
- Renaming host workflow dependency ids to companion names  
- Silent Prefer table edits that break Wired hard-deps without fixing skills  
- Declaring `Verification: verified` (human only)  
- Skipping worktree when writing outside `.goal-driven/`  
- Expanding into delivery/runtime-verification **thin-wrap**

---

## 9. PR / delivery conventions

- Feature branches: `feat/<card-slug>` inside worktree under `.worktrees/<card-slug>/`  
- Commits: `feat:` / `fix:` / `docs:` / `chore:` per AGENTS  
- After archive (opsx cards): delivery-discipline → open PR; stop at closeout **keep** or **PR-only** — **do not choose merge**  
- PR body: Summary + Test plan checklist from §7  
- Leave `【覆盖率门控跳过】coverage-gate: never` note if merge-discipline is ever invoked by human later  

---

## 10. Handback package (executor → human)

When queue batch stops, produce acceptance package per `goal-driven-queue` Stage 3:

- progress.md + verification.md with one section per card  
- Each card Acceptance Summary: engine report path, branch, PR URL, result tier  
- Verification column: all `awaiting`  
- Print paths; open HTML views only if Trigger was interactive and system-browser discipline applies  

**Do not** ask the human to merge inside the unattended run. Park merge tickets.

---

## 11. Verifier Agent checklist (later — human says「验收」)

Verifier (planner conversation) checks **without re-implementing**:

1. Each PR exists; tip matches claimed SHA; CI green.  
2. Smoke: 4.2 is `[x]`; evidence path readable; commands look isolated.  
3. Lint: `npm run lint:prefer-companion` exits 0; CI workflow references it.  
4. Complementary docs: no new hard-deps on delivery/runtime-verification for those companions.  
5. Matt: Prefer text exists; `pr-code-review` untouched as Prefer-away.  
6. No `skills/<companion-name>/` vendored trees.  
7. OpenSpec archives present for opsx cards; main specs consistent if merged — if unmerged, check PR tips only.  
8. Record Verification: verified | returned per card with reasons.

---

## 12. Suggested executor prompt (paste to the other Agent)

```text
You are the unattended executor for open-skills companion backlog.
Read and obey: docs/plans/companion-program-backlog-handoff.md (frozen).
Load skills: goal-driven-queue, ai-proxy-discipline, git-worktree-discipline, opsx-solve-workflow, goal-driven-workflow.
1) Bootstrap queue + config + four cards from §5 (apply Waits-on from §6).
2) Thin-freeze Stage-exit policy: ai-proxy per charter §4.
3) 「跑队列」 with Concurrency 2, worktree isolation.
4) Per card: worktree → engine → PR open → stop (no merge).
5) Stage 3 acceptance package; all Verification awaiting.
If scope creep or reserved action: ticket + park. Do not merge main.
```

---

## 13. Document history

| Date | Event |
|------|--------|
| 2026-12-10 | Grill freeze; handoff authored for goal-driven-queue + ai-proxy execution |
