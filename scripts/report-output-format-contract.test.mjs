import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const root = new URL("..", import.meta.url);
const read = (rel) => fs.readFileSync(new URL(rel, root), "utf8");
const exists = (rel) => fs.existsSync(new URL(rel, root));

test("report-output-discipline and its renderer are removed", () => {
  assert.equal(exists("skills/report-output-discipline"), false);
  for (const rel of [
    "skills/goal-driven-queue/scripts/render-html.mjs",
    "skills/goal-driven-queue/scripts/queue-pages.mjs",
    "skills/goal-driven-queue/scripts/core-bridge.mjs",
    "scripts/human-facing-html-contract.test.mjs",
    "scripts/review-html-flow-contract.test.mjs",
  ]) {
    assert.equal(exists(rel), false, `${rel} must stay removed`);
  }
});

test("no skill references the removed discipline or renderer", () => {
  const skillsDir = new URL("skills", root);
  const dirs = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory());
  for (const dir of dirs) {
    for (const file of ["SKILL.md", "reference.md", "template.md"]) {
      const url = new URL(`skills/${dir.name}/${file}`, root);
      if (!fs.existsSync(url)) continue;
      const body = fs.readFileSync(url, "utf8");
      assert.doesNotMatch(
        body,
        /report-output-discipline|render-core|render-mermaid|render-html\.mjs|queue-pages|core-bridge/,
        `${dir.name}/${file} still references the removed shared renderer pipeline`,
      );
    }
  }
});

test("report hosts deliver Markdown only", () => {
  for (const rel of [
    "skills/tech-review-doc/SKILL.md",
    "skills/test-guide-from-code/SKILL.md",
    "skills/git-release-finish/SKILL.md",
    "skills/essence-diagnosis/SKILL.md",
    "skills/competitive-research/SKILL.md",
    "skills/evolution-review/SKILL.md",
  ]) {
    const body = read(rel);
    assert.doesNotMatch(
      body,
      /derived HTML|派生 HTML|both paths|report-output-discipline|Registry row/,
      `${rel} still carries the derived HTML pipeline`,
    );
  }
});

test("queue and long-run records no longer generate HTML views", () => {
  for (const rel of [
    "skills/goal-driven-queue/SKILL.md",
    "skills/goal-driven-queue/reference.md",
    "skills/goal-driven-workflow/SKILL.md",
    "skills/goal-driven-workflow/reference.md",
  ]) {
    const body = read(rel);
    assert.doesNotMatch(
      body,
      /Human-Facing HTML Views|review\.html|evidence\.html|verification\.html|progress\.html|renderReviewPage|renderEvidencePage/,
      `${rel} still describes generated HTML views`,
    );
  }
});

test("report-output-format capability keeps the decoupled Markdown/HTML contract", () => {
  const spec = read("openspec/specs/report-output-format/spec.md");
  assert.match(spec, /Markdown 为唯一交付格式/);
  assert.doesNotMatch(spec, /派生 HTML/);
});

test("derived report HTML stays out of gitignore rules", () => {
  const gitignore = read(".gitignore");
  assert.doesNotMatch(gitignore, /docs\/reports\/\*\*\/\*\.html/);
});

test("evolution ledger stays trackable", () => {
  const gitignore = read(".gitignore");
  assert.match(gitignore, /^!docs\/reports\/evolution\/$/m);
});
