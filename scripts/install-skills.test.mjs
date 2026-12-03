import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import {
  DEFAULT_AGENTS,
  MATTPOCOCK_SKILLS,
  MATTPOCOCK_SOURCE,
  NO_GLOBAL_AGENTS,
  SUPERPOWERS_SKILLS,
  SUPERPOWERS_SOURCE,
  buildCompanionCliArgs,
  filterAgentsForGlobalInstall,
  formatLaunchLine,
  hasCloneFailure,
  hasPromptScriptGlobalFail,
  missingInstalledSkills,
  npxInvocation,
  npxLaunchFailureHint,
  parseArgs,
  resolveNpxLaunch,
} from './install-skills.mjs'

test('filterAgentsForGlobalInstall drops promptscript and eve', () => {
  const out = filterAgentsForGlobalInstall([
    'claude-code',
    'promptscript',
    'cursor',
    'eve',
    'PromptScript',
  ])
  assert.deepEqual(out, ['claude-code', 'cursor'])
})

test('filterAgentsForGlobalInstall dedupes case-insensitively', () => {
  assert.deepEqual(filterAgentsForGlobalInstall(['Cursor', 'cursor', 'CURSOR']), [
    'Cursor',
  ])
})

test('hasPromptScriptGlobalFail detects CLI failure line', () => {
  assert.equal(
    hasPromptScriptGlobalFail(
      '✗ solve-workflow → PromptScript: PromptScript does not support global skill installation',
    ),
    true,
  )
  assert.equal(hasPromptScriptGlobalFail('✓ solve-workflow (copied)'), false)
})

test('hasCloneFailure detects real clone-timeout output with ANSI and CR noise', () => {
  const out =
    '\x1b[31m■\x1b[39m Failed to clone repository\r\n' +
    '[SKILLS_GIT_CLONE_TIMEOUT] Clone timed out after 300s\r\n'
  assert.equal(hasCloneFailure(out), true)
})

test('hasCloneFailure detects Installation failed', () => {
  assert.equal(hasCloneFailure('\x1b[2K\r✗ Installation failed'), true)
})

test('hasCloneFailure ignores successful output with a copied skill', () => {
  assert.equal(hasCloneFailure('\x1b[32m✓\x1b[39m ~/.agents/skills/x\nInstalled 1 skill'), false)
  assert.equal(hasCloneFailure('\r\x1b[2K⠙ Installing…\r✓ done'), false)
  assert.equal(hasCloneFailure(''), false)
  assert.equal(hasCloneFailure(undefined), false)
})

test('missingInstalledSkills returns names absent or without SKILL.md', () => {
  const root = mkdtempSync(join(tmpdir(), 'open-skills-missing-'))
  try {
    for (const name of ['alpha', 'beta']) {
      mkdirSync(join(root, name))
      writeFileSync(join(root, name, 'SKILL.md'), `---\nname: ${name}\n---\n`)
    }
    mkdirSync(join(root, 'gamma')) // directory exists, no SKILL.md

    assert.deepEqual(missingInstalledSkills(root, ['alpha', 'beta']), [])
    assert.deepEqual(missingInstalledSkills(root, ['alpha', 'beta', 'delta']), ['delta'])
    assert.deepEqual(missingInstalledSkills(root, ['alpha', 'gamma']), ['gamma'])
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('parseArgs defaults and env override', () => {
  const d = parseArgs([])
  assert.equal(d.source, 'FuDesign2008/open-skills')
  assert.equal(d.skill, '*')
  assert.deepEqual(d.agents, [...DEFAULT_AGENTS])
  assert.ok(NO_GLOBAL_AGENTS.includes('promptscript'))

  const e = parseArgs(['--source', '.', '-s', 'git-commit'], {
    OPEN_SKILLS_AGENTS: 'claude-code,promptscript,cursor',
  })
  assert.equal(e.source, '.')
  assert.equal(e.skill, 'git-commit')
  assert.deepEqual(e.agents, ['claude-code', 'cursor'])
})

test('parseArgs defaults roles true; --no-roles opts out', () => {
  assert.equal(parseArgs([]).roles, true)
  assert.equal(parseArgs(['--no-roles']).roles, false)
  assert.equal(parseArgs(['--no-roles', '--no-prune']).roles, false)
})

test('parseArgs companion flags default false; combinable', () => {
  const base = parseArgs([])
  assert.equal(base.withSuperpowers, false)
  assert.equal(base.withMattpocock, false)

  assert.equal(parseArgs(['--with-superpowers']).withSuperpowers, true)
  assert.equal(parseArgs(['--with-superpowers']).withMattpocock, false)
  assert.equal(parseArgs(['--with-mattpocock']).withMattpocock, true)
  const both = parseArgs(['--with-superpowers', '--with-mattpocock'])
  assert.equal(both.withSuperpowers, true)
  assert.equal(both.withMattpocock, true)
})

test('companion allowlists match documented counts and Superpowers exclusion', () => {
  assert.equal(SUPERPOWERS_SKILLS.length, 14)
  assert.equal(MATTPOCOCK_SKILLS.length, 27)
  assert.ok(!SUPERPOWERS_SKILLS.includes('using-superpowers'))
  assert.equal(SUPERPOWERS_SOURCE, 'https://github.com/obra/superpowers.git')
  assert.equal(MATTPOCOCK_SOURCE, 'mattpocock/skills')
})

test('buildCompanionCliArgs emits repeated --skill per name', () => {
  const agents = ['claude-code', 'cursor']
  const args = buildCompanionCliArgs(SUPERPOWERS_SOURCE, ['alpha', 'beta'], agents)
  assert.deepEqual(args.slice(0, 6), [
    'skills',
    'add',
    SUPERPOWERS_SOURCE,
    '-g',
    '--yes',
    '--skill',
  ])
  assert.equal(args[6], 'alpha')
  assert.equal(args[7], '--skill')
  assert.equal(args[8], 'beta')
  assert.deepEqual(args.slice(args.indexOf('--agent') + 1), agents)
})

test('resolveNpxLaunch prefers bundled npm on win32', () => {
  const execPath = 'C:\\node\\node.exe'
  const cli = 'C:\\node\\node_modules\\npm\\bin\\npx-cli.js'
  const plan = resolveNpxLaunch({
    execPath,
    platform: 'win32',
    fileExists: (p) => p === cli,
  })
  assert.equal(plan.via, 'node-npx-cli')
  assert.equal(plan.command, execPath)
  assert.deepEqual(plan.args, [cli])
})

test('resolveNpxLaunch resolves the POSIX ../lib layout', () => {
  const execPath = '/usr/local/bin/node'
  const cli = '/usr/local/lib/node_modules/npm/bin/npx-cli.js'
  const plan = resolveNpxLaunch({
    execPath,
    platform: 'linux',
    fileExists: (p) => p === cli,
  })
  assert.equal(plan.via, 'node-npx-cli')
  assert.equal(plan.command, execPath)
  assert.deepEqual(plan.args, [cli])
})

test('resolveNpxLaunch falls back to npx when no entry exists', () => {
  for (const platform of ['win32', 'linux', 'darwin']) {
    const plan = resolveNpxLaunch({ execPath: '/x/node', platform, fileExists: () => false })
    assert.equal(plan.via, 'npx-fallback')
    assert.equal(plan.command, 'npx')
    assert.deepEqual(plan.args, [])
  }
})

test('npxInvocation keeps a spaced --source value as one argv entry', () => {
  const cliArgs = ['skills', 'add', 'C:\\my repo\\open-skills', '-g']
  const fallback = npxInvocation(
    resolveNpxLaunch({ execPath: '/x/node', platform: 'win32', fileExists: () => false }),
    cliArgs,
  )
  assert.equal(fallback.via, 'npx-fallback')
  assert.equal(fallback.command, 'npx')
  assert.deepEqual(fallback.args, cliArgs)
  assert.equal(fallback.args[2], 'C:\\my repo\\open-skills')

  const cli = 'C:\\node\\node_modules\\npm\\bin\\npx-cli.js'
  const nodePlan = resolveNpxLaunch({
    execPath: 'C:\\node\\node.exe',
    platform: 'win32',
    fileExists: (p) => p === cli,
  })
  assert.deepEqual(npxInvocation(nodePlan, cliArgs).args, [cli, ...cliArgs])
})

test('npxLaunchFailureHint explains the Windows fallback only', () => {
  const fallback = { command: 'npx', args: [], via: 'npx-fallback' }
  const resolved = { command: 'node', args: ['npx-cli.js'], via: 'node-npx-cli' }
  assert.match(npxLaunchFailureHint(fallback, 'win32'), /npx-cli\.js/)
  assert.equal(npxLaunchFailureHint(fallback, 'linux'), null)
  assert.equal(npxLaunchFailureHint(resolved, 'win32'), null)
})

test('formatLaunchLine reflects the resolved plan instead of a hardcoded npx', () => {
  const resolved = {
    command: '/usr/local/bin/node',
    args: ['/usr/local/lib/node_modules/npm/bin/npx-cli.js', 'skills', 'add', '.'],
    via: 'node-npx-cli',
  }
  assert.equal(
    formatLaunchLine(resolved),
    '→ /usr/local/bin/node /usr/local/lib/node_modules/npm/bin/npx-cli.js skills add .',
  )
  assert.equal(
    formatLaunchLine({ command: 'npx', args: ['skills', 'add', '.'], via: 'npx-fallback' }),
    '→ npx skills add .',
  )
})
