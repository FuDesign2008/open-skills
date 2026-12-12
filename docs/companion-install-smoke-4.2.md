# Companion install smoke — Wave1 task 4.2

> **Date**: 2026-12-10  
> **Baseline**: `origin/main` @ `bd309bc` (v3.53.0)  
> **Branch**: `feat/smoke-companion-install-4.2`  
> **Node**: v22.22.0 · **skills CLI**: 1.10.1 (via npx)

Prove dual-flag companion install (`--with-superpowers` + `--with-mattpocock`) against a **clean / throwaway** agent skills directory. Operator real `~/.claude/skills` / `~/.agents/skills` were **not** wiped.

## Isolation

```bash
SMOKE_HOME=$(mktemp -d /tmp/open-skills-smoke-4.2.XXXXXX)
export HOME="$SMOKE_HOME"
# Defaults agents: claude-code cursor opencode (needed so primary
# GLOBAL_SKILL_ROOTS[0] = $HOME/.agents/skills is populated for post-install verify)
unset OPEN_SKILLS_AGENTS
```

Successful run used: `HOME=/tmp/open-skills-smoke-4.2.qghyan` (throwaway; may already be gone).

## Command

From worktree root (local source; skip roles sync — out of scope for this card):

```bash
node scripts/install-skills.mjs --source . --no-roles \
  --with-superpowers --with-mattpocock
```

## Results

| Step | Exit / status | Notes |
|------|---------------|--------|
| Overall script | **0** | `✓ Global install finished without PromptScript failure noise.` |
| open-skills full install | OK | Found/install 74 skills; `✓ manifest updated: 74 skill(s) claimed` |
| Superpowers companion | OK | `✓ Superpowers companion install finished` (upstream discovery listed 15; allowlist installed **14**, `using-superpowers` absent) |
| Matt Pocock companion | OK | `✓ Matt Pocock companion install finished` (upstream discovery listed 40; allowlist installed **27**) |

### Allowlist counts under `$HOME/.agents/skills` (SKILL.md present)

| Bundle | Expected | Installed | Failures |
|--------|----------|-----------|----------|
| Superpowers (excl. `using-superpowers`) | 14 | **14** | 0 |
| Matt Pocock | 27 | **27** | 0 |
| open-skills (manifest) | 74 | **74** | 0 |
| Total dirs under `.agents/skills` | 74+14+27=115 | **115** | — |

Spot-checked present: `brainstorming`, `verification-before-completion`, `ask-matt`, `grilling`, `writing-for-agents`.  
Spot-checked absent: `using-superpowers`; no `misc` / `in-progress` names in the smoke listing.

Claude Code paths under `$HOME/.claude/skills` were symlinks into the universal `$HOME/.agents/skills` tree (skills CLI 1.10.x layout).

## Earlier attempt (documented partial)

First attempt with `OPEN_SKILLS_AGENTS=claude-code` only:

- Skills landed under `$HOME/.claude/skills` only.
- Script post-check expects primary root `$HOME/.agents/skills` → reported `74/74 missing` and **exit 1** before companions ran.
- Not a companion-flag bug; smoke must use default (multi-agent) install so `.agents/skills` is the universal root.

## Operator safety

- Real `$REAL_HOME/.claude/skills` and `~/.agents/skills` were not deleted by this smoke.
- All writes for the successful run targeted the throwaway `HOME`.

## Task closeout

Archive task **4.2** marked `[x]` with pointer to this file.
