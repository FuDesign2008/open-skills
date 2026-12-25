import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const root = new URL("..", import.meta.url);
const read = (rel) => fs.readFileSync(new URL(rel, root), "utf8");
const exists = (rel) => fs.existsSync(new URL(rel, root));

const WAVE2_TARGETS = [
  {
    name: "git-release-finish",
    maxLines: 180,
    disclosed: "skills/git-release-finish/references/phase-details.md",
    mustMatch: [
      /Phase 0.*Unconditional/i,
      /Phase 1\.5/i,
      /Phase 3\.5/i,
      /Phase 8.*Unconditional/i,
      /M\.1/,
      /M\.2/,
      /M\.3/,
      /check-conflict-markers\.mjs/,
    ],
  },
  {
    name: "opsx-solve-workflow",
    maxLines: 180,
    disclosed: "skills/opsx-solve-workflow/BRANCHES.md",
    mustMatch: [
      /opsx-workspace-gate/,
      /analysis-core/,
      /staged-review-flow/,
      /observability-advisory-discipline/,
      /context-budget-discipline/,
      /A→B→R→C→D/,
      /Before an opened-UI image supports the check, inspect it per `completion-evidence-discipline`\./,
    ],
  },
  {
    name: "merge-discipline",
    maxLines: 180,
    disclosed: "skills/merge-discipline/BRANCHES.md",
    mustMatch: [
      /A→B→R→C→D/,
      /coverage-gate:\\s\*\(always\|never\|ask\|auto\)\\b/,
      /T_trace/,
      /T_tracking/,
      /T_pr/,
      /T_local/,
    ],
  },
  {
    name: "opsx-jira-fix-workflow",
    maxLines: 180,
    disclosed: "skills/opsx-jira-fix-workflow/BRANCHES.md",
    mustMatch: [
      /opsx-workspace-gate/,
      /jira-status-lifecycle/,
      /jira-status-writeback/,
      /A→B→R→C→D/,
      /Before an opened-UI image supports the check, inspect it per `completion-evidence-discipline`\./,
    ],
  },
];

test("Wave 2 slimmed SKILL.md files stay within <=180 lines and disclose detail files", () => {
  for (const target of WAVE2_TARGETS) {
    const rel = `skills/${target.name}/SKILL.md`;
    const content = read(rel);
    const lines = content.split(/\r?\n/).length;
    assert.ok(
      lines <= target.maxLines,
      `${rel} has ${lines} lines, expected <= ${target.maxLines}`,
    );
    assert.ok(exists(target.disclosed), `missing disclosed file: ${target.disclosed}`);
    for (const pattern of target.mustMatch) {
      assert.match(content, pattern, `${rel} missing ${pattern}`);
    }
    assert.equal(
      content.includes("AskUserQuestion"),
      false,
      `${rel} must remain platform-agnostic (no AskUserQuestion)`,
    );
  }
});

test("Wave 2 slimmed skills each have valid evals/evals.json with >=5 cases", () => {
  for (const target of WAVE2_TARGETS) {
    const evalPath = `skills/${target.name}/evals/evals.json`;
    assert.ok(exists(evalPath), `missing evals: ${evalPath}`);
    const parsed = JSON.parse(read(evalPath));
    assert.equal(parsed.skill_name, target.name, evalPath);
    assert.ok(Array.isArray(parsed.evals) && parsed.evals.length >= 5, evalPath);
    for (const item of parsed.evals) {
      assert.ok(typeof item.prompt === "string" && item.prompt.length > 0, evalPath);
      assert.ok(
        typeof item.expected_output === "string" && item.expected_output.length > 0,
        evalPath,
      );
    }
  }
});

test("git-release-finish check-conflict-markers invocations match script CLI (--tracked and --files)", async () => {
  const { execFileSync, spawnSync } = await import("node:child_process");
  const os = await import("node:os");
  const path = await import("node:path");
  const { fileURLToPath } = await import("node:url");

  const phaseDetails = read("skills/git-release-finish/references/phase-details.md");
  assert.match(phaseDetails, /check-conflict-markers\.mjs"\s+--tracked\b/);
  assert.match(phaseDetails, /check-conflict-markers\.mjs"\s+--files\b/);

  const scriptPath = fileURLToPath(
    new URL("../skills/git-conflict-resolve/scripts/check-conflict-markers.mjs", import.meta.url),
  );
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ccm-wave2-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: tmpDir });
    fs.writeFileSync(path.join(tmpDir, "clean.md"), "Title\n=======\nBody\n");
    execFileSync("git", ["add", "clean.md"], { cwd: tmpDir });

    const cleanTracked = spawnSync(process.execPath, [scriptPath, "--tracked"], {
      cwd: tmpDir,
      encoding: "utf8",
    });
    assert.equal(cleanTracked.status, 0, cleanTracked.stderr);

    const cleanFiles = spawnSync(process.execPath, [scriptPath, "--files", "clean.md"], {
      cwd: tmpDir,
      encoding: "utf8",
    });
    assert.equal(cleanFiles.status, 0, cleanFiles.stderr);

    fs.writeFileSync(
      path.join(tmpDir, "bad.txt"),
      "<<<<<<< HEAD\nours\n=======\ntheirs\n>>>>>>> main\n",
    );
    execFileSync("git", ["add", "bad.txt"], { cwd: tmpDir });

    const dirtyTracked = spawnSync(process.execPath, [scriptPath, "--tracked"], {
      cwd: tmpDir,
      encoding: "utf8",
    });
    assert.equal(dirtyTracked.status, 1);

    const dirtyFiles = spawnSync(process.execPath, [scriptPath, "--files", "bad.txt"], {
      cwd: tmpDir,
      encoding: "utf8",
    });
    assert.equal(dirtyFiles.status, 1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
