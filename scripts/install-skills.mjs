#!/usr/bin/env node
/**
 * Global install helper for FuDesign2008/open-skills.
 *
 * Avoids vercel-labs/skills PromptScript (and Eve) global-install failure noise by
 * passing an explicit --agent list that excludes agents without globalSkillsDir.
 * See: https://github.com/vercel-labs/skills/issues/1352
 *
 * Also prunes stale global copies on full installs (`--skill '*'`): the skills CLI
 * only adds/updates and never removes, so skills deleted from this repo keep living
 * in global dirs with their old triggers. Attribution is manifest-based — only
 * directories this script previously claimed (recorded in .open-skills-manifest.json
 * next to the installed skills) are ever removed; skills from other sources are safe.
 *
 * Usage:
 *   node scripts/install-skills.mjs
 *   node scripts/install-skills.mjs --skill solve-workflow
 *   node scripts/install-skills.mjs --source .
 *   node scripts/install-skills.mjs --no-prune   (skip pruning on a full install)
 *   node scripts/install-skills.mjs --with-superpowers
 *   node scripts/install-skills.mjs --with-mattpocock
 *   OPEN_SKILLS_AGENTS="claude-code cursor" node scripts/install-skills.mjs
 */

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, posix, resolve, win32 } from 'node:path'
import { fileURLToPath } from 'node:url'
import { installRoles } from './install-roles.mjs'

/** Agents in skills CLI that have globalSkillsDir: undefined (skills@1.5.x). */
export const NO_GLOBAL_AGENTS = Object.freeze(['promptscript', 'eve'])

/** Default agents aligned with this repo's supported platforms. */
export const DEFAULT_AGENTS = Object.freeze(['claude-code', 'cursor', 'opencode'])

/** Superpowers companion source (public GitHub; not vendored in this repo). */
export const SUPERPOWERS_SOURCE = 'https://github.com/obra/superpowers.git'

/** Matt Pocock companion source. */
export const MATTPOCOCK_SOURCE = 'mattpocock/skills'

/** Superpowers allowlist (excludes meta skill `using-superpowers`). See docs/COMPANION_SKILLS.md */
export const SUPERPOWERS_SKILLS = Object.freeze([
  'brainstorming',
  'diagnosing-superpowers',
  'dispatching-parallel-agents',
  'executing-plans',
  'finishing-a-development-branch',
  'receiving-code-review',
  'requesting-code-review',
  'subagent-driven-development',
  'systematic-debugging',
  'test-driven-development',
  'using-git-worktrees',
  'verification-before-completion',
  'writing-plans',
  'writing-skills',
])

/** Matt Pocock allowlist (engineering + productivity). See docs/COMPANION_SKILLS.md */
export const MATTPOCOCK_SKILLS = Object.freeze([
  'ask-matt',
  'code-review',
  'codebase-design',
  'diagnosing-bugs',
  'domain-modeling',
  'grill-with-docs',
  'implement',
  'implement-spec',
  'improve-codebase-architecture',
  'pr',
  'prototype',
  'research',
  'retro',
  'setup-matt-pocock-skills',
  'tdd',
  'to-spec',
  'to-tickets',
  'triage',
  'wayfinder',
  'wizard',
  'grill-me',
  'grilling',
  'handoff',
  'teach',
  'to-questionnaire',
  'wait-what',
  'writing-for-agents',
])

const PROMPTSCRIPT_FAIL_RE =
  /PromptScript:\s*PromptScript does not support global skill installation/i

const MANIFEST_NAME = '.open-skills-manifest.json'

/** Global skill roots this script may prune in (existence-checked at run time). */
export const GLOBAL_SKILL_ROOTS = Object.freeze([
  join(homedir(), '.agents', 'skills'),
  join(homedir(), '.claude', 'skills'),
  join(homedir(), '.cursor', 'skills'),
])

/** Skill names currently shipped by this repo (skills/ top-level dirs with SKILL.md). */
export function repoSkillNames(repoRoot) {
  const skillsDir = join(repoRoot, 'skills')
  if (!existsSync(skillsDir)) return []
  return readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(skillsDir, d.name, 'SKILL.md')))
    .map((d) => d.name)
    .sort()
}

/** Read the manifest; returns [] when absent or malformed (never throws). */
export function readManifest(skillsRoot) {
  try {
    const parsed = JSON.parse(readFileSync(join(skillsRoot, MANIFEST_NAME), 'utf8'))
    if (!Array.isArray(parsed?.skills)) return []
    return parsed.skills.filter((s) => typeof s === 'string')
  } catch {
    return []
  }
}

/** Persist the claimed set. Manifest lives next to installed skills (hidden file). */
export function writeManifest(skillsRoot, names) {
  mkdirSync(skillsRoot, { recursive: true })
  writeFileSync(
    join(skillsRoot, MANIFEST_NAME),
    JSON.stringify({ repo: 'FuDesign2008/open-skills', skills: [...names].sort() }, null, 2) + '\n',
  )
}

/**
 * Compute the stale list: names the old manifest claimed that the new claim no
 * longer includes. Foreign skills (never claimed) can never appear here.
 */
export function staleList(oldNames, newNames) {
  const keep = new Set(newNames)
  return oldNames.filter((n) => !keep.has(n))
}

/**
 * Remove stale claimed dirs from every existing global root.
 * Prints each removal; returns the list of removed {root, name}.
 */
export function pruneStale(roots, stale) {
  const removed = []
  for (const root of roots) {
    if (!existsSync(root) || stale.length === 0) continue
    for (const name of stale) {
      const dir = join(root, name)
      if (existsSync(dir)) {
        rmSync(dir, { recursive: true, force: true })
        removed.push({ root, name })
        console.log(`✗ pruned stale skill: ${name} (from ${root})`)
      }
    }
  }
  return removed
}

/**
 * @param {string[]} agents
 * @param {readonly string[]} [denylist]
 * @returns {string[]}
 */
export function filterAgentsForGlobalInstall(agents, denylist = NO_GLOBAL_AGENTS) {
  const deny = new Set(denylist.map((a) => a.toLowerCase()))
  const seen = new Set()
  const out = []
  for (const raw of agents) {
    const a = String(raw).trim()
    if (!a) continue
    const key = a.toLowerCase()
    if (deny.has(key) || seen.has(key)) continue
    seen.add(key)
    out.push(a)
  }
  return out
}

/**
 * @param {string} output
 * @returns {boolean}
 */
export function hasPromptScriptGlobalFail(output) {
  return PROMPTSCRIPT_FAIL_RE.test(output)
}

/** Clone/installation failure signals emitted by the skills CLI. */
const CLONE_FAIL_RE =
  /Failed to clone repository|SKILLS_GIT_CLONE_TIMEOUT|Installation failed/

/** Strip ANSI CSI escapes; turn CR progress-bar rewrites into line breaks. */
function normalizeCliOutput(output) {
  return String(output ?? '')
    .replace(/\x1b\[[0-9;?]*[ -/]*[@-~]/g, '')
    .replace(/\r/g, '\n')
}

/**
 * True when install output reports a clone/installation failure. The CLI can
 * print these and still exit 0, so status alone cannot be trusted.
 * @param {string} output
 * @returns {boolean}
 */
export function hasCloneFailure(output) {
  return CLONE_FAIL_RE.test(normalizeCliOutput(output))
}

/**
 * Names from `names` not installed under `root` (missing dir or no SKILL.md).
 * @param {string} root
 * @param {string[]} names
 * @returns {string[]}
 */
export function missingInstalledSkills(root, names) {
  return names.filter((name) => !existsSync(join(root, name, 'SKILL.md')))
}

/**
 * Parse YAML frontmatter `dependencies:` array from a SKILL.md file.
 * Returns [] when absent or unreadable.
 * @param {string} skillMdPath
 * @returns {string[]}
 */
export function readSkillDependencies(skillMdPath) {
  if (!existsSync(skillMdPath)) return []
  const raw = readFileSync(skillMdPath, 'utf8')
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!m) return []
  const lines = m[1].split(/\r?\n/)
  const deps = []
  let inDeps = false
  for (const line of lines) {
    if (/^dependencies:\s*$/.test(line)) {
      inDeps = true
      continue
    }
    if (inDeps) {
      const item = line.match(/^\s+-\s+([A-Za-z0-9._-]+)\s*(?:#.*)?$/)
      if (item) {
        deps.push(item[1])
      } else if (/^\S/.test(line)) {
        break
      }
    }
  }
  return deps
}

/**
 * Resolve transitive frontmatter dependencies for `skillName` within `repoRoot`.
 * Splits dependencies into `inRepo` (shipped in repoRoot/skills) and `external`
 * (companion/third-party skills not shipped in this repo).
 * @param {string} repoRoot
 * @param {string} skillName
 * @returns {{ inRepo: string[], external: string[] }}
 */
export function resolveTransitiveDependencies(repoRoot, skillName) {
  const shipped = new Set(repoSkillNames(repoRoot))
  const inRepo = new Set()
  const external = new Set()
  const visited = new Set([skillName])
  const queue = [skillName]

  while (queue.length > 0) {
    const cur = queue.shift()
    const deps = readSkillDependencies(join(repoRoot, 'skills', cur, 'SKILL.md'))
    for (const dep of deps) {
      if (visited.has(dep)) continue
      visited.add(dep)
      if (shipped.has(dep)) {
        inRepo.add(dep)
        queue.push(dep)
      } else {
        external.add(dep)
      }
    }
  }
  return {
    inRepo: [...inRepo].sort(),
    external: [...external].sort(),
  }
}

/**
 * Validate installed frontmatter dependencies under `installedRoot` for the
 * given `skillNames` (defaults to all shipped skills in `repoRoot`).
 * @param {string} repoRoot
 * @param {string} installedRoot
 * @param {string[]} [skillNames]
 * @returns {{ missingInRepo: Array<{ skill: string, missing: string[] }>, missingExternal: Array<{ skill: string, missing: string[] }> }}
 */
export function validateRepoDependencies(repoRoot, installedRoot, skillNames) {
  const targets = skillNames ?? repoSkillNames(repoRoot)
  const missingInRepo = []
  const missingExternal = []
  for (const name of targets) {
    const { inRepo, external } = resolveTransitiveDependencies(repoRoot, name)
    const missIn = missingInstalledSkills(installedRoot, inRepo)
    const missExt = missingInstalledSkills(installedRoot, external)
    if (missIn.length > 0) missingInRepo.push({ skill: name, missing: missIn })
    if (missExt.length > 0) missingExternal.push({ skill: name, missing: missExt })
  }
  return { missingInRepo, missingExternal }
}

/**
 * @param {string[]} argv
 * @param {NodeJS.ProcessEnv} [env]
 */
export function parseArgs(argv, env = process.env) {
  let source = 'FuDesign2008/open-skills'
  let skill = '*'
  let prune = true
  let roles = true
  let withSuperpowers = false
  let withMattpocock = false
  const rest = []
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--source' && argv[i + 1]) {
      source = argv[++i]
    } else if ((a === '--skill' || a === '-s') && argv[i + 1]) {
      skill = argv[++i]
    } else if (a === '--no-prune') {
      prune = false
    } else if (a === '--no-roles') {
      roles = false
    } else if (a === '--with-superpowers') {
      withSuperpowers = true
    } else if (a === '--with-mattpocock') {
      withMattpocock = true
    } else if (a === '--help' || a === '-h') {
      return { help: true }
    } else {
      rest.push(a)
    }
  }
  const fromEnv = (env.OPEN_SKILLS_AGENTS || '')
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
  const agents = filterAgentsForGlobalInstall(
    fromEnv.length > 0 ? fromEnv : [...DEFAULT_AGENTS],
  )
  return {
    help: false,
    source,
    skill,
    prune,
    roles,
    withSuperpowers,
    withMattpocock,
    agents,
    rest,
  }
}

/**
 * Build skills CLI argv for a companion bundle (multiple --skill entries).
 * Companion installs must not touch open-skills manifest or prune state.
 * @param {string} source
 * @param {readonly string[]} skillNames
 * @param {string[]} agents
 * @param {string[]} [extraArgs]
 */
export function buildCompanionCliArgs(source, skillNames, agents, extraArgs = []) {
  return [
    'skills',
    'add',
    source,
    '-g',
    '--yes',
    ...skillNames.flatMap((name) => ['--skill', name]),
    '--agent',
    ...agents,
    ...extraArgs,
  ]
}

/**
 * Locate npm's npx CLI entry from the running Node installation so the skills
 * CLI can be launched without a shell or a Windows `.cmd` shim.
 * Returns { command, args, via } where `args` precede the skills CLI arguments.
 * @param {{ execPath?: string, platform?: string, fileExists?: (path: string) => boolean }} [options]
 * @returns {{ command: string, args: string[], via: 'node-npx-cli' | 'npx-fallback' }}
 */
export function resolveNpxLaunch({
  execPath = process.execPath,
  platform = process.platform,
  fileExists = existsSync,
} = {}) {
  const pathImpl = platform === 'win32' ? win32 : posix
  const execDir = pathImpl.dirname(execPath)
  const candidates = [
    pathImpl.join(execDir, 'node_modules', 'npm', 'bin', 'npx-cli.js'),
    pathImpl.join(execDir, '..', 'lib', 'node_modules', 'npm', 'bin', 'npx-cli.js'),
  ]
  for (const candidate of candidates) {
    if (fileExists(candidate)) {
      return { command: execPath, args: [candidate], via: 'node-npx-cli' }
    }
  }
  return { command: 'npx', args: [], via: 'npx-fallback' }
}

/**
 * Combine a launcher plan with the skills CLI arguments, keeping every value
 * as one discrete argv entry (no shell re-tokenization).
 * @param {{ command: string, args: string[], via: string }} plan
 * @param {string[]} cliArgs
 */
export function npxInvocation(plan, cliArgs) {
  return { command: plan.command, args: [...plan.args, ...cliArgs], via: plan.via }
}

/**
 * Render the launch plan for the progress log.
 * @param {{ command: string, args: string[] }} invocation
 */
export function formatLaunchLine(invocation) {
  return `→ ${invocation.command} ${invocation.args.join(' ')}`
}

/**
 * Diagnostic for the Windows case where npm's CLI entry could not be resolved
 * and the historical `npx` fallback is about to be spawned as a `.cmd` shim.
 * @param {{ via: string }} plan
 * @param {string} [platform]
 * @returns {string | null}
 */
export function npxLaunchFailureHint(plan, platform = process.platform) {
  if (plan.via !== 'npx-fallback' || platform !== 'win32') return null
  return (
    '\n  hint: npx is a Windows .cmd shim that Node cannot start directly, and npm\'s\n' +
    '  npx-cli.js was not found next to the Node binary. Reinstall Node with npm\n' +
    '  included, or run the same command from a shell.'
  )
}

function printHelp() {
  console.log(`Usage: node scripts/install-skills.mjs [--source <repo-or-path>] [--skill <name|*>] [--no-prune] [--no-roles]
       [--with-superpowers] [--with-mattpocock]

Optional companion bundles (after a successful open-skills install; allowlists in docs/COMPANION_SKILLS.md):
  --with-superpowers   Install ${SUPERPOWERS_SKILLS.length} Superpowers skills from ${SUPERPOWERS_SOURCE}
  --with-mattpocock    Install ${MATTPOCOCK_SKILLS.length} Matt Pocock skills from ${MATTPOCOCK_SOURCE}
  Companion installs do not update .open-skills-manifest.json or prune foreign skills.

Env:
  OPEN_SKILLS_AGENTS   Space/comma-separated agent ids (default: claude-code cursor opencode)
                       promptscript and eve are always excluded.

After a successful skills install, also syncs repo role agents to ~/.claude/agents/
unless --no-roles. Role prune follows --no-prune for this run. Standalone: node scripts/install-roles.mjs

Runs: the skills CLI through npm's npx-cli.js using the running Node binary
      (<node dir>/node_modules/npm/bin/npx-cli.js), so no shell or .cmd shim is
      launched; falls back to 'npx skills add ...' when that entry is not found.

Fails with exit 1 (no manifest refresh, no prune) when:
  - clone/install failures appear in output (Failed to clone repository,
    SKILLS_GIT_CLONE_TIMEOUT, Installation failed) — the CLI can still exit 0;
  - PromptScript global-install errors remain in output;
  - a full install leaves shipped skills missing on disk (no SKILL.md under the
    primary global root).
Prefer --source . to install from this local checkout instead of cloning.
Raise the clone timeout with SKILLS_CLONE_TIMEOUT_MS=<ms>.

Prune (full install only, i.e. --skill '*'):
  After install, removes global skill directories that a previous full install
  claimed (recorded in .open-skills-manifest.json) but that no longer exist in
  this repo. Foreign skills from other sources are never touched.
  Partial installs (--skill <name>) skip pruning and keep the manifest as-is.
  --no-prune skips pruning for this run.
`)
}

/**
 * Run the skills CLI once; prints output. Does not touch manifest or prune.
 * @param {{ command: string, args: string[] }} launchPlan from resolveNpxLaunch() (without cli args)
 * @param {string[]} cliArgs
 * @returns {{ result: import('node:child_process').SpawnSyncReturns<string>, output: string }}
 */
function runSkillsCli(launchPlan, cliArgs) {
  const launch = npxInvocation(launchPlan, cliArgs)
  console.log(formatLaunchLine(launch))
  const result = spawnSync(launch.command, launch.args, {
    encoding: 'utf8',
    shell: false,
    env: process.env,
  })
  const output = `${result.stdout || ''}${result.stderr || ''}`
  if (output) process.stdout.write(output)
  return { result, output, launch }
}

/**
 * @param {string} label human-readable bundle name for errors
 * @param {string} output combined stdout/stderr
 * @param {import('node:child_process').SpawnSyncReturns<string>} result
 * @param {{ via: string }} launch
 * @returns {number | null} exit code when failed; null when OK
 */
function companionInstallExitCode(label, output, result, launch) {
  if (hasCloneFailure(output)) {
    console.error(
      `\n✗ ${label} companion install: clone/install failure detected in output.\n` +
        '  open-skills install already succeeded; companion bundle was not installed.\n' +
        '  Fix network/source or install manually (see docs/COMPANION_SKILLS.md).',
    )
    return 1
  }
  if (hasPromptScriptGlobalFail(output)) {
    console.error(
      `\n✗ ${label} companion install: PromptScript global-install failure in output.\n` +
        '  open-skills install already succeeded.\n' +
        '  See https://github.com/vercel-labs/skills/issues/1352',
    )
    return 1
  }
  if (result.status !== 0 && result.status !== null) {
    console.error(
      `\n✗ ${label} companion install failed (exit ${result.status}).\n` +
        '  open-skills install already succeeded.',
    )
    return result.status
  }
  if (result.error) {
    console.error(
      `\n✗ ${label} companion install failed: ${result.error}\n` +
        '  open-skills install already succeeded.',
    )
    const hint = npxLaunchFailureHint(launch)
    if (hint) console.error(hint)
    return 1
  }
  return null
}

function main(argv = process.argv.slice(2)) {
  const parsed = parseArgs(argv)
  if (parsed.help) {
    printHelp()
    process.exit(0)
  }
  if (parsed.agents.length === 0) {
    console.error('No agents left after filtering; set OPEN_SKILLS_AGENTS to global-capable agents.')
    process.exit(1)
  }

  const isFullInstall = parsed.skill === '*'
  const repoRoot = resolve(fileURLToPath(import.meta.url), '..', '..')

  // On partial install (--skill <name>), automatically include transitive
  // in-repo frontmatter dependencies so hosts never land without their deps.
  let skillsToAdd = [parsed.skill]
  if (!isFullInstall) {
    const { inRepo } = resolveTransitiveDependencies(repoRoot, parsed.skill)
    if (inRepo.length > 0) {
      skillsToAdd = [parsed.skill, ...inRepo]
      console.log(
        `→ resolved ${inRepo.length} in-repo dependency skill(s) for ${parsed.skill}: ${inRepo.join(', ')}`,
      )
    }
  }

  const cliArgs = [
    'skills',
    'add',
    parsed.source,
    '-g',
    '--yes',
    ...skillsToAdd.flatMap((name) => ['--skill', name]),
    '--agent',
    ...parsed.agents,
    ...parsed.rest,
  ]

  const npxPlan = resolveNpxLaunch()
  const { result, output, launch } = runSkillsCli(npxPlan, cliArgs)

  if (hasCloneFailure(output)) {
    console.error(
      '\n✗ skills CLI clone/install failure detected in output. Refusing to treat as success.\n' +
        '  The global install did not complete; this repo was NOT updated.\n' +
        '  Fix options:\n' +
        '    1) Install from the local repo instead of cloning: node scripts/install-skills.mjs --source .\n' +
        '    2) Raise the clone timeout: SKILLS_CLONE_TIMEOUT_MS=900000 node scripts/install-skills.mjs',
    )
    process.exit(1)
  }

  if (hasPromptScriptGlobalFail(output)) {
    console.error(
      '\n✗ PromptScript global-install failure still present in output. Refusing to treat as success.\n' +
        '  See https://github.com/vercel-labs/skills/issues/1352',
    )
    process.exit(1)
  }

  if (result.status !== 0 && result.status !== null) {
    process.exit(result.status)
  }
  if (result.error) {
    console.error(result.error)
    const hint = npxLaunchFailureHint(launch)
    if (hint) console.error(hint)
    process.exit(1)
  }

  const primaryRoot = GLOBAL_SKILL_ROOTS[0]

  // Full installs must actually land every shipped skill on disk. A partial
  // clone/install can exit 0, so verify before touching manifest/prune state.
  if (isFullInstall) {
    const expected = repoSkillNames(repoRoot)
    const missing = missingInstalledSkills(primaryRoot, expected)
    if (missing.length > 0) {
      console.error(
        `\n✗ install incomplete: ${missing.length}/${expected.length} skill(s) missing under ${primaryRoot}\n` +
          missing.map((name) => `  - ${name}`).join('\n') +
          '\n  Manifest not updated. Re-run the install (or use --source .).',
      )
      process.exit(1)
    }
  } else {
    const depCheck = validateRepoDependencies(repoRoot, primaryRoot, [parsed.skill])
    if (depCheck.missingInRepo.length > 0) {
      console.error(
        `\n✗ dependency check failed for ${parsed.skill}: missing in-repo dependencies:\n` +
          depCheck.missingInRepo
            .map((entry) => `  - ${entry.skill}: ${entry.missing.join(', ')}`)
            .join('\n'),
      )
      process.exit(1)
    }
    if (depCheck.missingExternal.length > 0) {
      console.warn(
        `\n! external/companion dependencies not found under ${primaryRoot} (install with --with-superpowers / --with-mattpocock if needed):\n` +
          depCheck.missingExternal
            .map((entry) => `  - ${entry.skill}: ${entry.missing.join(', ')}`)
            .join('\n'),
      )
    }
  }

  // Post-install prune (full installs only). Runs only after a successful add:
  // a failed install must not touch global state.
  if (isFullInstall && parsed.prune) {
    const newNames = repoSkillNames(repoRoot)
    const oldNames = readManifest(primaryRoot)
    const stale = staleList(oldNames, newNames)
    if (stale.length > 0) {
      console.log(`\n→ pruning ${stale.length} stale skill(s) no longer shipped by this repo`)
      pruneStale(GLOBAL_SKILL_ROOTS, stale)
    }
    writeManifest(primaryRoot, newNames)
    console.log(`\n✓ manifest updated: ${newNames.length} skill(s) claimed`)
  } else if (isFullInstall && !parsed.prune) {
    console.log('\n✓ prune skipped (--no-prune); manifest left unchanged')
  } else {
    console.log('\n✓ partial install: prune and manifest intentionally skipped')
  }

  if (parsed.roles) {
    try {
      const roleResult = installRoles(repoRoot, { prune: parsed.prune })
      console.log(
        `✓ roles synced: ${roleResult.copied} file(s) → ${roleResult.rolesRoot}` +
          (parsed.prune ? '' : ' (role prune skipped with --no-prune)'),
      )
    } catch (err) {
      console.error(
        `\n✗ roles sync failed: ${err instanceof Error ? err.message : err}\n` +
          '  Skills install completed; re-run node scripts/install-roles.mjs',
      )
      process.exit(1)
    }
  } else {
    console.log('✓ roles sync skipped (--no-roles)')
  }

  const companions = []
  if (parsed.withSuperpowers) {
    companions.push({
      label: 'Superpowers',
      cliArgs: buildCompanionCliArgs(
        SUPERPOWERS_SOURCE,
        SUPERPOWERS_SKILLS,
        parsed.agents,
        parsed.rest,
      ),
    })
  }
  if (parsed.withMattpocock) {
    companions.push({
      label: 'Matt Pocock',
      cliArgs: buildCompanionCliArgs(MATTPOCOCK_SOURCE, MATTPOCOCK_SKILLS, parsed.agents, parsed.rest),
    })
  }

  for (const bundle of companions) {
    console.log(`\n→ companion bundle: ${bundle.label}`)
    const companionRun = runSkillsCli(npxPlan, bundle.cliArgs)
    const failCode = companionInstallExitCode(
      bundle.label,
      companionRun.output,
      companionRun.result,
      companionRun.launch,
    )
    if (failCode !== null) {
      process.exit(failCode)
    }
    console.log(`✓ ${bundle.label} companion install finished`)
  }

  console.log('✓ Global install finished without PromptScript failure noise.')
}

const isMain =
  Boolean(process.argv[1]) &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMain) {
  main()
}
