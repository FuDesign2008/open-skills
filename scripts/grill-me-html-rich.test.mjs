import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  validateHtmlText,
  validateHtmlFile,
} from "../skills/grill-me-html/scripts/validate-html-page.mjs";

const validatorPath = fileURLToPath(
  new URL("../skills/grill-me-html/scripts/validate-html-page.mjs", import.meta.url),
);
const snippetPath = fileURLToPath(
  new URL("../skills/html-page-discipline/assets/lightbox-snippet.html", import.meta.url),
);
const lightboxSnippet = fs.readFileSync(snippetPath, "utf8");

const BASE_STYLE = `<style>
  :root { color-scheme: light dark; --bg: #ffffff; --fg: #1a1a1a; }
  @media (prefers-color-scheme: dark) { :root { --bg: #111111; --fg: #eeeeee; } }
</style>`;

const DISPLAY_SCRIPT = `<script>
(function () {
  var panels = document.querySelectorAll('[data-panel]');
  document.querySelectorAll('[data-target-panel]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-target-panel');
      panels.forEach(function (panel) {
        panel.hidden = panel.getAttribute('data-panel') !== target;
      });
    });
  });
})();
</script>`;

function page({ body = "<p>Question body</p>", context = true, afterMain = "", title = "Round 1" } = {}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  ${BASE_STYLE}
</head>
<body>
  <main>
    ${context ? '<section id="design-tree-context"><p>Design tree context</p></section>' : ""}
    ${body}
  </main>
${afterMain}
</body>
</html>`;
}

function richBody(extra = "") {
  return `
    <p>Which branch should we take?</p>
    <button type="button" data-target-panel="a">Option A</button>
    <button type="button" data-target-panel="b">Option B</button>
    <section data-panel="a">Branch A detail</section>
    <section data-panel="b" hidden>Branch B detail</section>
    ${DISPLAY_SCRIPT}
    ${extra}
  `;
}

function makeTempDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gmh-rich-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function runCli(args) {
  return spawnSync(process.execPath, [validatorPath, ...args], { encoding: "utf8" });
}

test("default profile remains static and rejects scripts when profile is omitted", () => {
  const roundWithScript = page({ body: richBody() });
  assert.ok(validateHtmlText(roundWithScript).some((i) => i.includes("<script>")));
  assert.ok(
    validateHtmlText(roundWithScript, { mode: "round" }).some((i) => i.includes("<script>")),
  );
  assert.ok(
    validateHtmlText(roundWithScript, { mode: "round", profile: "static" }).some((i) =>
      i.includes("<script>"),
    ),
  );

  const uiWithScript = page({ body: richBody(), context: false });
  assert.ok(
    validateHtmlText(uiWithScript, { mode: "ui" }).some((i) => i.includes("<script>")),
  );

  assert.deepEqual(validateHtmlText(page({ body: "<p>Script-free round</p>" })), []);
});

test("profile rich accepts display scripts in round and ui modes while round keeps #design-tree-context", (t) => {
  const richRound = page({ body: richBody(), context: true });
  assert.deepEqual(validateHtmlText(richRound, { mode: "round", profile: "rich" }), []);

  const richUi = page({ body: richBody(), context: false });
  assert.deepEqual(validateHtmlText(richUi, { mode: "ui", profile: "rich" }), []);

  assert.deepEqual(validateHtmlText(richUi, { mode: "round", profile: "rich" }), [
    'Round page missing id="design-tree-context" section',
  ]);

  const dir = makeTempDir(t);
  const file = path.join(dir, "rich-round.html");
  fs.writeFileSync(file, richRound);
  assert.deepEqual(validateHtmlFile(file, { mode: "round", profile: "rich" }), []);
});

test("rich profile still rejects bare issue keys, non-navigable hrefs, and inline handlers", () => {
  for (const mode of ["round", "ui"]) {
    const context = mode === "round";
    const bareKeyHtml = page({ body: richBody("<p>See ABC-123 and XYZ-9</p>"), context });
    const bareIssues = validateHtmlText(bareKeyHtml, { mode, profile: "rich" });
    assert.ok(bareIssues.some((i) => i.includes("ABC-123") && i.includes("XYZ-9")), JSON.stringify(bareIssues));
    assert.ok(!bareIssues.some((i) => i.includes("<script>")), `rich allows script in ${mode}`);

    for (const snippet of [
      '<a href="#">ABC-123</a>',
      '<a href="">ABC-123</a>',
      "<a>ABC-123</a>",
      '<a href="javascript:alert(1)">ABC-123</a>',
    ]) {
      const hrefHtml = page({ body: richBody(`<p>${snippet}</p>`), context });
      const hrefIssues = validateHtmlText(hrefHtml, { mode, profile: "rich" });
      assert.ok(
        hrefIssues.some((i) => i.includes("href")),
        `${mode} rejects ${snippet}: ${JSON.stringify(hrefIssues)}`,
      );
      assert.ok(!hrefIssues.some((i) => i.includes("<script>")), `rich allows script for ${snippet}`);
    }

    const linkedHtml = page({
      body: richBody('<p><a href="https://jira.example.com/browse/ABC-123">ABC-123</a></p>'),
      context,
    });
    assert.deepEqual(validateHtmlText(linkedHtml, { mode, profile: "rich" }), []);

    const inlineHandlerHtml = page({
      body: richBody('<button type="button" onclick="doSomething()">Run</button>'),
      context,
    });
    assert.ok(
      validateHtmlText(inlineHandlerHtml, { mode, profile: "rich" }).some((i) =>
        i.includes("event handler"),
      ),
    );
  }
});

test("rich content images require lightbox and pass with real snippet and local image", (t) => {
  const dir = makeTempDir(t);
  const evidenceDir = path.join(dir, "evidence");
  fs.mkdirSync(evidenceDir, { recursive: true });
  fs.writeFileSync(path.join(evidenceDir, "a.png"), Buffer.from("89504e470d0a1a0a", "hex"));

  const imgBody = richBody('<figure><img src="./evidence/a.png" alt="Branch diagram"></figure>');

  for (const mode of ["round", "ui"]) {
    const missingLightboxHtml = page({ body: imgBody, context: mode === "round" });
    const issues = validateHtmlText(missingLightboxHtml, {
      mode,
      profile: "rich",
      baseDir: dir,
    });
    assert.ok(issues.some((i) => i.includes("hpd-lightbox")), `${mode}: ${JSON.stringify(issues)}`);
    assert.ok(!issues.some((i) => i.includes("<script>")), `${mode} rich allows script`);
  }

  const richRoundWithLightbox = page({
    body: imgBody,
    context: true,
    afterMain: `\n${lightboxSnippet}\n`,
  });
  const roundFile = path.join(dir, "rich-round.html");
  fs.writeFileSync(roundFile, richRoundWithLightbox);
  assert.deepEqual(
    validateHtmlText(richRoundWithLightbox, { mode: "round", profile: "rich", baseDir: dir }),
    [],
  );
  assert.deepEqual(validateHtmlFile(roundFile, { mode: "round", profile: "rich" }), []);

  const richUiWithLightbox = page({
    body: imgBody,
    context: false,
    afterMain: `\n${lightboxSnippet}\n`,
  });
  const uiFile = path.join(dir, "rich-ui.html");
  fs.writeFileSync(uiFile, richUiWithLightbox);
  assert.deepEqual(validateHtmlFile(uiFile, { mode: "ui", profile: "rich" }), []);

  const cliImageRun = runCli(["--mode", "round", "--profile", "rich", roundFile]);
  assert.equal(cliImageRun.status, 0, cliImageRun.stderr);

  const base64Html = page({
    body: richBody('<img src="data:image/png;base64,iVBORw0KGgo=" alt="inline">'),
    context: true,
    afterMain: `\n${lightboxSnippet}\n`,
  });
  const base64Issues = validateHtmlText(base64Html, { mode: "round", profile: "rich" });
  assert.ok(base64Issues.some((i) => /base64|data:/i.test(i)), JSON.stringify(base64Issues));
  assert.ok(!base64Issues.some((i) => i.includes("<script>")), "base64 page still uses rich profile");
});

test("CLI --profile is orthogonal to --mode, defaults to static, and exits 2 on invalid profiles", (t) => {
  const dir = makeTempDir(t);
  const richRoundFile = path.join(dir, "rich-round.html");
  const richUiFile = path.join(dir, "rich-ui.html");
  const staticRoundFile = path.join(dir, "static-round.html");
  const staticUiFile = path.join(dir, "static-ui.html");

  fs.writeFileSync(richRoundFile, page({ body: richBody(), context: true }));
  fs.writeFileSync(richUiFile, page({ body: richBody(), context: false }));
  fs.writeFileSync(staticRoundFile, page({ body: "<p>Static round</p>", context: true }));
  fs.writeFileSync(staticUiFile, page({ body: "<p>Static ui</p>", context: false }));

  const defaultRun = runCli([richRoundFile]);
  assert.equal(defaultRun.status, 1);
  assert.match(defaultRun.stderr, /FAIL\s+/);
  assert.match(defaultRun.stderr, /<script>|script-free/);

  const explicitStaticRun = runCli(["--profile", "static", richRoundFile]);
  assert.equal(explicitStaticRun.status, 1);

  const richRoundRun = runCli([richRoundFile, "--profile", "rich"]);
  assert.equal(richRoundRun.status, 0, richRoundRun.stderr);
  assert.match(richRoundRun.stdout, /^OK\s+/m);
  assert.match(richRoundRun.stdout, /mode=round/);
  assert.match(richRoundRun.stdout, /profile=rich/);

  const richUiRun = runCli(["--profile", "rich", "--mode", "ui", richUiFile]);
  assert.equal(richUiRun.status, 0, richUiRun.stderr);
  assert.match(richUiRun.stdout, /mode=ui/);
  assert.match(richUiRun.stdout, /profile=rich/);

  const richMissingContextRun = runCli(["--mode", "round", "--profile", "rich", richUiFile]);
  assert.equal(richMissingContextRun.status, 1);
  assert.match(richMissingContextRun.stderr, /design-tree-context/);

  const defaultRoundOk = runCli(["--mode", "round", staticRoundFile]);
  assert.equal(defaultRoundOk.status, 0, defaultRoundOk.stderr);
  assert.match(defaultRoundOk.stdout, /mode=round/);
  assert.match(defaultRoundOk.stdout, /profile=static/);

  const defaultUiOk = runCli(["--mode", "ui", staticUiFile]);
  assert.equal(defaultUiOk.status, 0, defaultUiOk.stderr);
  assert.match(defaultUiOk.stdout, /mode=ui/);
  assert.match(defaultUiOk.stdout, /profile=static/);

  for (const args of [
    ["--profile", "bogus", richRoundFile],
    ["--profile", "RICH", richRoundFile],
    [richRoundFile, "--profile"],
    ["--profile", "--mode", "round", richRoundFile],
    ["--profile", "rich"],
  ]) {
    const res = runCli(args);
    assert.equal(res.status, 2, `expected exit 2 for ${JSON.stringify(args)}, got ${res.status}`);
    assert.match(res.stderr, /Usage:/);
  }

  assert.equal(runCli(["--mode", "bogus", staticRoundFile]).status, 2);

  const invalidApiProfile = validateHtmlText(page({ body: "<p>Static</p>" }), {
    mode: "round",
    profile: "bogus",
  });
  assert.ok(invalidApiProfile.some((i) => i.includes("profile")), JSON.stringify(invalidApiProfile));
});
