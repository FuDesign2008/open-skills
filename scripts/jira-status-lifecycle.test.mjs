import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const root = new URL("..", import.meta.url);
const read = (rel) => fs.readFileSync(new URL(rel, root), "utf8");

function frontmatter(rel) {
  const match = read(rel).match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(match, `missing frontmatter: ${rel}`);
  return match[1];
}

function dependencies(rel) {
  const lines = frontmatter(rel).split(/\r?\n/);
  const start = lines.findIndex((line) => /^dependencies:\s*$/.test(line));
  if (start === -1) return [];
  const deps = [];
  for (const line of lines.slice(start + 1)) {
    const match = line.match(/^\s+-\s+(.+?)\s*$/);
    if (!match) break;
    deps.push(match[1]);
  }
  return deps;
}

const lifecycle = "skills/jira-status-lifecycle/SKILL.md";
const outcomes = [
  "stop-identity-unresolved",
  "stop-transition-failed",
  "need-claim",
  "continue-claimed",
  "continue-already-in-progress",
  "continue-unchanged",
  "continue-not-assignee",
  "incomplete-identity",
  "incomplete-not-assignee",
  "status-satisfied",
  "transition-fixed",
  "incomplete-transition",
];

test("lifecycle skill does not depend on the writeback skill", () => {
  assert.deepEqual(dependencies(lifecycle), []);
  assert.equal(frontmatter(lifecycle).includes("user-invocable: false"), true);
});

test("jira hosts and writeback depend on the lifecycle skill", () => {
  for (const rel of [
    "skills/jira-fix-workflow/SKILL.md",
    "skills/opsx-jira-fix-workflow/SKILL.md",
    "skills/jira-status-writeback/SKILL.md",
  ]) {
    assert.ok(dependencies(rel).includes("jira-status-lifecycle"), rel);
  }
});

test("writeback discovers fixed transitions before deciding", () => {
  const body = read("skills/jira-status-writeback/SKILL.md");
  // Platform-neutral discovery intent (not a hard-coded MCP tool name).
  const discover = body.indexOf("lists available issue transitions");
  const decide = body.indexOf("decidePostMerge");
  assert.ok(discover !== -1 && decide !== -1 && discover < decide);
  assert.equal(body.includes("Pass boolean `true` to `applyTransitionResult`"), true);
  assert.equal(body.includes("Pass `false` for every other result"), true);
});

test("opsx reads assignee before the before-analysis decision", () => {
  const body = read("skills/opsx-jira-fix-workflow/SKILL.md");
  const listed = body.indexOf("Jira ID, title, priority, status, assignee");
  const decision = body.indexOf("before-analysis decision");
  assert.ok(listed !== -1 && decision !== -1 && listed < decision);
});

test("ai-proxy host pointers do not park developer-owned status transitions", () => {
  for (const rel of ["skills/jira-fix-workflow/SKILL.md", "skills/opsx-jira-fix-workflow/SKILL.md"]) {
    assert.equal(read(rel).includes("Jira writeback stay human-only"), false, rel);
  }
});

test("writeback fixed outcomes stay behind the assignee gate", () => {
  const spec = read("openspec/specs/jira-status-writeback/spec.md");
  const block = (heading, end) => {
    const start = spec.indexOf(heading);
    assert.ok(start !== -1, heading);
    return spec.slice(start, spec.indexOf(end, start + heading.length));
  };
  const already = block("#### Scenario: Already fixed", "#### Scenario:");
  const missing = block("#### Scenario: No matching transition", "### Requirement:");
  assert.match(already, /assigned to the session user/);
  assert.match(missing, /assigned to the session user/);
  assert.match(spec, /incomplete-not-assignee/);
  const skill = read("skills/jira-status-writeback/SKILL.md");
  assert.equal(skill.includes("An already-`fixed` status is `status-satisfied`"), false);
});

test("skill prose names every decision outcome", () => {
  const body = read(lifecycle);
  for (const outcome of outcomes) {
    assert.ok(body.includes(outcome), `missing outcome ${outcome}`);
  }
  assert.equal(body.includes("jira-status-writeback"), true);
});
