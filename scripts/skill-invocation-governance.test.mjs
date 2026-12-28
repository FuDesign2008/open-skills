import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  validateHtmlFile,
  validateHtmlText,
} from "../skills/grill-me-html/scripts/validate-html-page.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..");
const skillsDir = path.join(repoRoot, "skills");

function listSkills() {
  return fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({
      name: d.name,
      file: path.join(skillsDir, d.name, "SKILL.md"),
    }))
    .filter((s) => fs.existsSync(s.file))
    .map((s) => {
      const content = fs.readFileSync(s.file, "utf8");
      const m = content.match(/^---\n([\s\S]*?)\n---/);
      const fm = m ? m[1] : "";
      const dm = fm.match(/^description:\s*"(.*)"\s*$/m);
      return {
        ...s,
        content,
        fm,
        lines: content.trimEnd().split("\n").length,
        descLen: dm ? [...dm[1]].length : 0,
        userInvocableFalse: /^user-invocable:\s*false\s*$/m.test(fm),
        disableModelInvocation: /^disable-model-invocation:\s*true\s*$/m.test(fm),
      };
    });
}

test("no skill sets both user-invocable: false and disable-model-invocation: true", () => {
  const conflicts = listSkills()
    .filter((s) => s.userInvocableFalse && s.disableModelInvocation)
    .map((s) => s.name);
  assert.deepEqual(conflicts, []);
});

test("open-skills-router exists, is model-invoked, concise, and covers every disable-model-invocation skill", () => {
  const skills = listSkills();
  const router = skills.find((s) => s.name === "open-skills-router");
  assert.ok(router, "skills/open-skills-router/SKILL.md must exist");
  assert.equal(router.userInvocableFalse, false);
  assert.equal(router.disableModelInvocation, false);
  assert.ok(router.lines <= 120, `expected open-skills-router <= 120 lines, got ${router.lines}`);

  const explicitSkills = skills
    .filter((s) => s.disableModelInvocation)
    .map((s) => s.name);
  assert.ok(
    explicitSkills.length >= 35,
    `expected >= 35 explicit-only skills, got ${explicitSkills.length}`
  );

  const missing = explicitSkills.filter(
    (name) => !router.content.includes(`\`${name}\``)
  );
  assert.deepEqual(
    missing,
    [],
    `open-skills-router must list every disable-model-invocation skill; missing: ${missing.join(", ")}`
  );
});

test("always-loaded model-invoked description budget stays under 25000 chars", () => {
  const skills = listSkills();
  const alwaysLoadedChars = skills
    .filter((s) => !s.disableModelInvocation)
    .reduce((sum, s) => sum + s.descLen, 0);
  assert.ok(
    alwaysLoadedChars < 25000,
    `expected always-loaded description budget < 25000 chars, got ${alwaysLoadedChars}`
  );
});

test("skills-index reflects open-skills-router and explicit-only (否) invocation column", () => {
  const indexContent = fs.readFileSync(
    path.join(repoRoot, "docs", "generated", "skills-index.md"),
    "utf8"
  );
  assert.match(indexContent, /\| \*\*open-skills-router\*\* \|[^|]*\| 是 \| 是 \|/);
  assert.match(indexContent, /\| \*\*opsx-solve-workflow\*\* \|[^|]*\| 是 \| 否 \|/);
  assert.match(indexContent, /\| \*\*grill-me-html\*\* \|[^|]*\| 是 \| 否 \|/);
});

test("grill-me-html static HTML validator passes round-shell and rejects scripts/missing dark mode", () => {
  const shellPath = path.join(repoRoot, "skills", "grill-me-html", "assets", "round-shell.html");
  assert.deepEqual(validateHtmlFile(shellPath, { mode: "round" }), []);

  const badHtml = '<!doctype html><html><body><main onclick="x()"><script>alert(1)</script></main></body></html>';
  const issues = validateHtmlText(badHtml, { mode: "round" });
  assert.ok(issues.some((i) => i.includes("<script>")));
  assert.ok(issues.some((i) => i.includes("event handler")));
  assert.ok(issues.some((i) => i.includes("color-scheme: light dark")));
  assert.ok(issues.some((i) => i.includes("design-tree-context")));
});

test("created and rewritten skills have valid, de-identified skill-creator evals.json", () => {
  const targetSkills = [
    "open-skills-router",
    "git-conflict-resolve",
    "solve-workflow",
    "grill-me-html",
    "html-page-discipline",
    "debug-workflow",
    "distill-session",
  ];
  for (const name of targetSkills) {
    const evalsPath = path.join(skillsDir, name, "evals", "evals.json");
    assert.equal(fs.existsSync(evalsPath), true, `${evalsPath} must exist`);
    const raw = fs.readFileSync(evalsPath, "utf8");
    assert.doesNotMatch(raw, /netease|ynote|YNOTR/i, `${name} evals must be deid-safe`);
    const parsed = JSON.parse(raw);
    assert.equal(parsed.skill_name, name);
    assert.ok(
      Array.isArray(parsed.evals) && parsed.evals.length >= 5,
      `${name} must have >= 5 eval cases`
    );
    for (const item of parsed.evals) {
      assert.ok(item.id && item.prompt && item.expected_output);
    }
    const skillMd = fs.readFileSync(path.join(skillsDir, name, "SKILL.md"), "utf8");
    assert.doesNotMatch(skillMd, /AskUserQuestion/, `${name} must stay platform-agnostic`);
  }
});
