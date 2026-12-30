import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const root = new URL("..", import.meta.url);
const read = (rel) => fs.readFileSync(new URL(rel, root), "utf8");
const exists = (rel) => fs.existsSync(new URL(rel, root));

const skillUrl = "skills/grill-me-html/SKILL.md";
const referenceUrl = "skills/grill-me-html/reference.md";
const shellUrl = "skills/grill-me-html/assets/round-shell.html";
const evalsUrl = "skills/grill-me-html/evals/evals.json";

test("grill-me-html skill files exist", () => {
  for (const rel of [skillUrl, referenceUrl, shellUrl, evalsUrl]) {
    assert.equal(exists(rel), true, `${rel} exists`);
  }
});

test("grill-me-html frontmatter and routing contract", () => {
  const skill = read(skillUrl);
  assert.match(skill, /^name: grill-me-html$/m);
  assert.match(skill, /^version: "1\.0\.0"$/m);
  assert.match(skill, /^user-invocable: true$/m);

  const depsBlock = skill.match(/^dependencies:\n((?:  - .+\n)*)/m);
  assert.ok(depsBlock, "dependencies block present");
  const deps = depsBlock[0];
  for (const dep of [
    "grilling",
    "system-browser-open-discipline",
    "explain-clearly",
    "html-explain",
    "html-page-discipline",
  ]) {
    assert.match(deps, new RegExp(`^  - ${dep}$`, "m"));
  }

  const description = skill.split("\n").find((line) => line.startsWith("description:"));
  assert.ok(description, "description line present");
  assert.match(description, /^description: ".*"$/);
  assert.ok(description.replace(/^description: "/, "").replace(/"$/, "").length <= 1024);

  for (const phrase of [
    "grill-me-html",
    "「HTML 版 grill-me」",
    "「用 HTML 拷问我」",
    "「用 HTML 展开这个问题」",
    "看不懂这个问题",
    "用 HTML 解释",
    "UI 问题用 HTML 讲清楚",
    "grilling",
    "explain-clearly",
    "html-explain",
    "teach",
    "tech-review-doc",
  ]) {
    assert.ok(description.includes(phrase), `description includes ${phrase}`);
  }

  assert.match(skill, /\.grill-me-html\//);
  assert.match(skill, /system-browser-open-discipline/);
  assert.match(skill, /grilling/);
  assert.match(skill, /explain-clearly/);
  assert.match(skill, /html-explain/);
  assert.match(skill, /abort/i);
  assert.match(skill, /Static is the default/);
  assert.match(skill, /--profile <static\|rich>/);
  assert.match(skill, /rich profile/i);
  assert.match(skill, /answers stay in chat/i);
  assert.match(skill, /design[- ]tree/i);
  assert.match(skill, /not reproduced on real device/i);
  assert.match(skill, /Every round/i);
  assert.match(skill, /reference\.md/);
  assert.match(skill, /assets\/round-shell\.html/);
  assert.match(skill, /target="_blank"/);
  assert.match(skill, /rel="noopener noreferrer"/);
  assert.match(skill, /unlinked-ref/);
  assert.doesNotMatch(skill, /AskUserQuestion/);
  assert.doesNotMatch(skill, /platform X uses|X 平台用/);
});

test("grill-me-html reference documents both profiles and shell stays static and deid-safe", () => {
  const reference = read(referenceUrl);
  assert.match(reference, /example\.com/);
  assert.match(reference, /my-project/);
  assert.match(reference, /Round page outline/i);
  assert.match(reference, /UI-issue page outline/i);
  assert.match(reference, /grilling/);
  assert.match(reference, /system-browser-open-discipline/);
  assert.match(reference, /not reproduced on real device/i);
  assert.match(reference, /Options/i);
  assert.match(reference, /Recommendation/i);
  assert.match(reference, /External reference hyperlinks/);
  assert.match(reference, /target="_blank" rel="noopener noreferrer"/);
  assert.match(reference, /unlinked-ref/);
  assert.match(reference, /git remote get-url origin/);
  assert.match(reference, /--profile rich/);
  assert.match(reference, /### Rich profile/);
  assert.match(reference, /lightbox-snippet\.html/);

  const shell = read(shellUrl);
  assert.match(shell, /target="_blank" rel="noopener noreferrer"/);
  assert.match(shell, /unlinked-ref/);
  assert.match(shell, /<style/i);
  assert.doesNotMatch(shell, /<script/i);
  assert.match(shell, /color-scheme:\s*light dark/);
  assert.doesNotMatch(shell, /color-scheme:\s*light\s*;/);
  assert.match(shell, /--bg\b/);
  assert.match(shell, /prefers-color-scheme:\s*dark/);
  assert.match(shell, /design-tree-context/);
  assert.match(shell, /Option/i);

  const evals = JSON.parse(read(evalsUrl));
  assert.equal(evals.skill_name, "grill-me-html");
  assert.ok(Array.isArray(evals.evals) && evals.evals.length >= 5);
  for (const item of evals.evals) {
    assert.ok(item.id && item.prompt && item.expected_output);
  }

  const all = [skillUrl, referenceUrl, shellUrl, evalsUrl].map(read).join("\n");
  assert.doesNotMatch(all, /netease|ynote|YNOTR/i);
});

test("grill-me-html is registered in docs", () => {
  const agents = read("AGENTS.md");
  assert.match(
    agents,
    /\| grill-me-html \| 工作流 \| grilling、system-browser-open-discipline、explain-clearly、html-explain、html-page-discipline（HTML 优先 grilling 宿主：每轮静态或交互式 HTML 页 \+ UI 问题 HTML 表达分支） \|/,
  );

  const companion = read("docs/COMPANION_SKILLS.md");
  assert.match(
    companion,
    /\| `grill-me-html` \| `grilling`（硬依赖；缺则 abort；访谈协议委托伴生；主机负责每轮静态或交互式 HTML 页与按需单题解释） \|/,
  );
});
