import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  NON_ISSUE_KEY_PREFIXES,
  isNavigableHref,
  findBareIssueKeys,
  validateHtmlPageText,
  validateHtmlPageFile,
} from "../skills/html-page-discipline/scripts/validate-html-page.mjs";
import {
  validateHtmlText as validateGrillHtmlText,
  validateHtmlFile as validateGrillHtmlFile,
} from "../skills/grill-me-html/scripts/validate-html-page.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..");
const hpdDir = path.join(repoRoot, "skills", "html-page-discipline");
const validatorPath = path.join(hpdDir, "scripts", "validate-html-page.mjs");
const snippetPath = path.join(hpdDir, "assets", "lightbox-snippet.html");
const snippet = fs.readFileSync(snippetPath, "utf8");

const BASE_STYLE = `<style>
  :root { color-scheme: light dark; --bg: #ffffff; --fg: #1a1a1a; }
  @media (prefers-color-scheme: dark) { :root { --bg: #111111; --fg: #eeeeee; } }
  main { max-width: 48rem; margin: 0 auto; }
</style>`;

function page(body, afterMain = "") {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Fixture</title>
  ${BASE_STYLE}
</head>
<body>
  <main>
    ${body}
  </main>
${afterMain}
</body>
</html>`;
}

function makeFixtureDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hpd-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, "evidence"), { recursive: true });
  const pngBytes = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
  fs.writeFileSync(path.join(dir, "evidence", "shot-1.png"), pngBytes);
  fs.writeFileSync(path.join(dir, "evidence", "a.png"), pngBytes);
  return dir;
}

function runCli(args) {
  return spawnSync(process.execPath, [validatorPath, ...args], { encoding: "utf8" });
}

test("valid static page with relative image wrapped in <a target=\"_blank\"> passes text, file, and CLI checks", (t) => {
  const dir = makeFixtureDir(t);
  const html = page(
    `<p>See <a href="https://jira.example.com/jira/browse/ABC-123" target="_blank" rel="noopener noreferrer">ABC-123</a>.</p>
     <a href="./evidence/shot-1.png" target="_blank" rel="noopener noreferrer"><img src="./evidence/shot-1.png" alt="shot"></a>`,
  );
  assert.deepEqual(validateHtmlPageText(html, { baseDir: dir }), []);
  assert.deepEqual(validateHtmlPageText(html), [], "validateHtmlPageText without baseDir skips disk checks");

  const file = path.join(dir, "page.html");
  fs.writeFileSync(file, html);
  assert.deepEqual(validateHtmlPageFile(file), []);
  assert.deepEqual(validateHtmlPageFile(file, { profile: "static" }), []);

  const cli = runCli([file]);
  assert.equal(cli.status, 0, cli.stderr);
  assert.match(cli.stdout, /OK\s+.*\(static\)/);
});

test("missing relative image file fails for src or <a> href when baseDir is known", (t) => {
  const dir = makeFixtureDir(t);
  const html = page(
    `<a href="./evidence/missing-target.png" target="_blank" rel="noopener noreferrer"><img src="./evidence/missing-src.png" alt="missing"></a>`,
  );
  assert.deepEqual(validateHtmlPageText(html), [], "no baseDir means no disk existence check");
  const issues = validateHtmlPageText(html, { baseDir: dir });
  assert.ok(issues.some((i) => i.includes(path.join(dir, "evidence", "missing-src.png"))));
  assert.ok(issues.some((i) => i.includes(path.join(dir, "evidence", "missing-target.png"))));

  const file = path.join(dir, "missing.html");
  fs.writeFileSync(file, html);
  assert.ok(validateHtmlPageFile(file).length > 0, "validateHtmlPageFile auto-passes baseDir");
  assert.deepEqual(validateHtmlPageFile(file, { baseDir: undefined }), [], "explicit baseDir: undefined opts out of disk checks");

  const cli = runCli([file, "--profile", "static"]);
  assert.equal(cli.status, 1);
  assert.match(cli.stderr, /FAIL/);
  assert.match(cli.stderr, /missing-src\.png/);
});

test("img src with file:// URL fails in every profile and option combination", () => {
  for (const profile of ["static", "rich"]) {
    const html =
      profile === "rich"
        ? page(`<img src="file:///tmp/a.png" alt="local">`, snippet)
        : page(`<a href="./a.png" target="_blank"><img src="file:///tmp/a.png" alt="local"></a>`);
    const issues = validateHtmlPageText(html, { profile, allowBase64: true });
    assert.ok(issues.some((i) => i.includes("file://")), `${profile} rejects file:// src: ${JSON.stringify(issues)}`);
  }
});

test("base64 data: src fails by default and passes with allowBase64 in rich profile, never as static zoom", () => {
  const dataImg = `<img src="data:image/png;base64,AAAA" alt="inline">`;
  const richDefault = validateHtmlPageText(page(dataImg, snippet), { profile: "rich" });
  assert.ok(richDefault.some((i) => i.includes("data:")), "base64 rejected by default in rich");

  assert.deepEqual(validateHtmlPageText(page(dataImg, snippet), { profile: "rich", allowBase64: true }), []);

  const staticAllowed = validateHtmlPageText(
    page(`<a href="https://example.com/a.png" target="_blank" rel="noopener noreferrer">${dataImg}</a>`),
    { profile: "static", allowBase64: true },
  );
  assert.ok(staticAllowed.some((i) => i.includes("base64")), "static zoom still rejects data: img");
});

test("rich base64 page passes CLI with --profile rich --allow-base64", (t) => {
  const dir = makeFixtureDir(t);
  const file = path.join(dir, "base64.html");
  fs.writeFileSync(file, page(`<img src="data:image/png;base64,AAAA" alt="inline">`, snippet));

  const denied = runCli([file, "--profile", "rich"]);
  assert.equal(denied.status, 1);
  const allowed = runCli([file, "--profile", "rich", "--allow-base64"]);
  assert.equal(allowed.status, 0, allowed.stderr);
  assert.match(allowed.stdout, /\(rich\)/);
});

test("external http(s) <a> without target=\"_blank\" fails by default and passes with requireTargetBlank: false", () => {
  const html = page(`<p><a href="https://example.com/x">link text</a></p>`);
  const defaultIssues = validateHtmlPageText(html);
  assert.ok(defaultIssues.some((i) => i.includes('target="_blank"')), JSON.stringify(defaultIssues));
  assert.deepEqual(validateHtmlPageText(html, { requireTargetBlank: false }), []);
});

test("static profile rejects <script>, unwrapped <img>, and image links lacking target=\"_blank\"", () => {
  const scriptIssues = validateHtmlPageText(page(`<script>console.log("hi")</script><p>ok</p>`), { profile: "static" });
  assert.ok(scriptIssues.some((i) => i.includes("<script>")), JSON.stringify(scriptIssues));

  const unwrapped = validateHtmlPageText(page(`<img src="https://example.com/a.png" alt="remote">`));
  assert.ok(unwrapped.some((i) => i.includes("<a")), JSON.stringify(unwrapped));

  const noTarget = validateHtmlPageText(
    page(`<a href="https://example.com/a.png" rel="noopener noreferrer"><img src="https://example.com/a.png" alt="remote"></a>`),
  );
  assert.ok(noTarget.some((i) => i.includes('target="_blank"')), JSON.stringify(noTarget));

  const selfTarget = validateHtmlPageText(
    page(`<a href="./evidence/a.png" target="_self"><img src="./evidence/a.png" alt="local"></a>`),
  );
  assert.ok(selfTarget.some((i) => i.includes('target="_blank"')));

  const nonImageRelativeHref = validateHtmlPageText(page(`<p><a href="./local-file.html">doc</a></p>`));
  assert.ok(nonImageRelativeHref.some((i) => i.includes("Anchor tags must have")));
});

test("rich profile requires #hpd-lightbox and <main> placement for content images, and passes with real snippet", (t) => {
  const dir = makeFixtureDir(t);
  const withoutSnippet = page(`<img src="./evidence/a.png" alt="demo">`);
  assert.ok(
    validateHtmlPageText(withoutSnippet, { profile: "rich" }).some((i) => i.includes("hpd-lightbox")),
    "rich content image without lightbox marker fails",
  );

  const outsideMain = `<!DOCTYPE html><html><head>${BASE_STYLE}</head><body><img src="./evidence/a.png" alt="demo"><main><p>text</p></main>${snippet}</body></html>`;
  assert.ok(validateHtmlPageText(outsideMain, { profile: "rich" }).some((i) => i.includes("<main>")));

  const richHtml = page(`<img src="./evidence/a.png" alt="demo">`, `\n${snippet}\n`);
  assert.deepEqual(validateHtmlPageText(richHtml, { profile: "rich", baseDir: dir }), []);

  const file = path.join(dir, "rich.html");
  fs.writeFileSync(file, richHtml);
  assert.deepEqual(validateHtmlPageFile(file, { profile: "rich" }), []);
  const cli = runCli([file, "--profile", "rich"]);
  assert.equal(cli.status, 0, cli.stderr);
  assert.match(cli.stdout, /\(rich\)/);
});

test("pages without content images do not require lightbox in rich; data-no-zoom skips zoom only", (t) => {
  const dir = makeFixtureDir(t);
  assert.deepEqual(validateHtmlPageText(page(`<p>No images here</p>`), { profile: "rich" }), []);

  const decorative = page(`<p>Logo:</p><img data-no-zoom src="./evidence/a.png" alt="logo">`);
  assert.deepEqual(validateHtmlPageText(decorative, { profile: "rich", baseDir: dir }), []);
  assert.deepEqual(validateHtmlPageText(decorative, { profile: "static", baseDir: dir }), []);

  const badDecorativeSrc = page(`<img data-no-zoom src="file:///tmp/logo.png" alt="logo">`);
  assert.ok(validateHtmlPageText(badDecorativeSrc, { baseDir: dir }).some((i) => i.includes("file://")));
});

test("bare issue key fails; linked, unlinked-ref, code, and allowlisted prefixes pass; decoy hrefs fail", () => {
  const bare = validateHtmlPageText(page(`<p>Related to ABC-123</p>`));
  assert.ok(bare.some((i) => i.startsWith("Unlinked issue-like reference(s)") && i.includes("ABC-123")));

  const passHtml = page(`
    <p><a href="https://jira.example.com/browse/ABC-123" target="_blank" rel="noopener noreferrer">ABC-123</a></p>
    <p><span class="unlinked-ref">ABC-124</span></p>
    <p><code>ABC-125</code> and <pre>ABC-126</pre></p>
    <p>Encoding UTF-8 over HTTP-2 with SHA-256; bare shell ref !42 stays prompt-only.</p>
  `);
  assert.deepEqual(validateHtmlPageText(passHtml), []);

  for (const anchor of [
    `<a data-href="https://example.com/ABC-1">ABC-1</a>`,
    `<a xlink:href="https://example.com/ABC-1">ABC-1</a>`,
    `<a href="#">ABC-1</a>`,
    `<a href="#section">ABC-1</a>`,
    `<a href="">ABC-1</a>`,
    `<a>ABC-1</a>`,
  ]) {
    const issues = validateHtmlPageText(page(anchor));
    assert.ok(issues.some((i) => i.startsWith("Anchor tags must have")), `${anchor} fails: ${JSON.stringify(issues)}`);
  }
});

test("helper exports and options flags behave per contract", () => {
  assert.ok(NON_ISSUE_KEY_PREFIXES instanceof Set);
  for (const prefix of ["UTF", "HTTP", "HTTPS", "SHA", "ISO", "RFC", "SSH", "HDMI"]) {
    assert.ok(NON_ISSUE_KEY_PREFIXES.has(prefix), `prefix ${prefix} allowlisted`);
  }
  assert.equal(isNavigableHref("https://example.com/a"), true);
  assert.equal(isNavigableHref(" http://localhost:8080/x "), true);
  assert.equal(isNavigableHref("file:///tmp/a.html"), true);
  assert.equal(isNavigableHref("#frag"), false);
  assert.equal(isNavigableHref("javascript:alert(1)"), false);
  assert.deepEqual(findBareIssueKeys(`<p>ABC-1 ABC-1 <span class="unlinked-ref">DEF-2</span> GHI-3</p>`), ["ABC-1", "GHI-3"]);

  const minimal = "<p>bare fragment without tokens or main</p>";
  assert.deepEqual(validateHtmlPageText(minimal, { requireMain: false, requireTokens: false }), []);
  const withMainNoTokens = page("text").replace(BASE_STYLE, "");
  assert.ok(validateHtmlPageText(withMainNoTokens).some((i) => i.includes("color-scheme: light dark")));
  assert.deepEqual(validateHtmlPageText(withMainNoTokens, { requireTokens: false }), []);

  const onclick = page(`<p>hello</p>`).replace("<main>", '<main onclick="run()">');
  assert.ok(validateHtmlPageText(onclick).some((i) => i.includes("event handler")));

  const emptyMain = `<html><head>${BASE_STYLE}</head><body><main>   </main></body></html>`;
  assert.ok(validateHtmlPageText(emptyMain).some((i) => i.includes("<main>")));
  assert.deepEqual(validateHtmlPageText(emptyMain, { requireMain: false }), []);

  assert.deepEqual(validateHtmlPageText(""), ["HTML content is empty"]);
});

test("CLI exit codes and multi-file reporting follow 0/1/2 contract", (t) => {
  const dir = makeFixtureDir(t);
  const okFile = path.join(dir, "ok.html");
  const badFile = path.join(dir, "bad.html");
  fs.writeFileSync(okFile, page(`<p>All good.</p>`));
  fs.writeFileSync(badFile, page(`<p>Unlinked ABC-123</p>`));

  assert.equal(runCli([]).status, 2);
  assert.equal(runCli(["--bogus", okFile]).status, 2);
  assert.equal(runCli([okFile, "--profile"]).status, 2);
  assert.equal(runCli([okFile, "--profile", "interactive"]).status, 2);
  assert.equal(runCli(["--profile", "--allow-base64", okFile]).status, 2);
  assert.match(runCli([]).stderr, /Usage:/);

  const multi = runCli([badFile, okFile, "--profile", "static"]);
  assert.equal(multi.status, 1);
  assert.match(multi.stderr, new RegExp(`FAIL ${badFile.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:`));
  assert.match(multi.stderr, /ABC-123/);
  assert.match(multi.stdout, new RegExp(`OK\\s+${okFile.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\(static\\)`));

  const missingFile = runCli([path.join(dir, "does-not-exist.html")]);
  assert.equal(missingFile.status, 1);
  assert.match(missingFile.stderr, /File not found/);
  assert.deepEqual(validateHtmlPageFile(path.join(dir, "does-not-exist.html")), [
    `File not found: ${path.join(dir, "does-not-exist.html")}`,
  ]);
});

test("lightbox snippet is self-contained, hpd-prefixed, and de-identified", () => {
  const internalPattern = new RegExp(["net" + "ease", "yn" + "ote", "Y" + "NOTR"].join("|"), "i");
  assert.match(snippet, /\bid="hpd-lightbox"/);
  assert.match(snippet, /<script>/);
  assert.match(snippet, /<\/script>/);
  assert.match(snippet, /<style>/);
  assert.match(snippet, /color-scheme:\s*light dark/);
  assert.match(snippet, /prefers-color-scheme:\s*dark/);
  for (const id of ["hpd-lb-img", "hpd-lb-cap", "hpd-lb-zoom", "hpd-lb-vp", "hpd-lb-inner"]) {
    assert.ok(snippet.includes(`id="${id}"`), `snippet declares #${id}`);
  }
  assert.doesNotMatch(snippet, /r4-lb/);
  assert.doesNotMatch(snippet, internalPattern);
  assert.doesNotMatch(snippet, /\son[a-z]+\s*=/i);
  assert.doesNotMatch(snippet, /<img\b[^>]*\son[a-z]+\s*=/i);
});

test("grill-me-html thin wrapper integrates html-page-discipline and keeps mode behavior", (t) => {
  const dir = makeFixtureDir(t);
  const roundBody = `<section id="design-tree-context"><p>Context</p></section>
    <a href="./evidence/shot-1.png" target="_blank" rel="noopener noreferrer"><img src="./evidence/shot-1.png" alt="shot"></a>`;
  const html = page(roundBody);
  assert.deepEqual(validateGrillHtmlText(html, { mode: "round", baseDir: dir }), []);

  const unwrapped = validateGrillHtmlText(page(`<section id="design-tree-context">ctx</section><img src="./evidence/shot-1.png" alt="s">`), { mode: "ui" });
  assert.ok(unwrapped.some((i) => i.includes("<a")), "wrapper enforces static image zoom whenever <img> exists");

  const uiFile = path.join(dir, "ui.html");
  fs.writeFileSync(uiFile, page(`<p>UI issue</p>`));
  assert.deepEqual(validateGrillHtmlFile(uiFile, { mode: "ui" }), []);

  const grillCli = path.join(repoRoot, "skills", "grill-me-html", "scripts", "validate-html-page.mjs");
  const out = execFileSync(process.execPath, [grillCli, "--mode", "ui", uiFile], { encoding: "utf8" });
  assert.match(out, /^OK\s+/m);
});

test("host skills reference html-page-discipline and shells pass shared static validator", () => {
  const hpdSkill = fs.readFileSync(path.join(hpdDir, "SKILL.md"), "utf8");
  assert.match(hpdSkill, /^user-invocable: false$/m);
  assert.doesNotMatch(hpdSkill, /^disable-model-invocation:/m);
  for (const ref of ["reference.md", "assets/lightbox-snippet.html", "scripts/validate-html-page.mjs"]) {
    assert.ok(hpdSkill.includes(ref), `SKILL.md references ${ref}`);
  }

  for (const host of ["grill-me-html", "html-explain"]) {
    const skill = fs.readFileSync(path.join(repoRoot, "skills", host, "SKILL.md"), "utf8");
    assert.match(skill, /^  - html-page-discipline$/m, `${host} declares html-page-discipline dependency`);
  }

  for (const shellRel of ["skills/grill-me-html/assets/round-shell.html", "skills/html-explain/assets/page-shell.html"]) {
    const shellPath = path.join(repoRoot, shellRel);
    assert.deepEqual(validateHtmlPageFile(shellPath, { profile: "static" }), [], `${shellRel} passes shared static validator`);
  }
});

test("rejects directory, fragment-only, and query-only image src and image link href", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hpd-nonfile-"));
  try {
    fs.mkdirSync(path.join(dir, "evidence"));
    fs.writeFileSync(path.join(dir, "evidence", "a.png"), Buffer.from("89504e47", "hex"));

    // positive control: real relative file passes in both profiles
    assert.deepEqual(
      validateHtmlPageText(page('<a href="./evidence/a.png" target="_blank" rel="noopener noreferrer"><img src="./evidence/a.png" alt="ok"></a>'), { profile: "static", baseDir: dir }),
      [],
    );
    assert.deepEqual(
      validateHtmlPageText(page('<img src="./evidence/a.png?x=1#y" alt="ok">', snippet), { profile: "rich", baseDir: dir }),
      [],
    );

    for (const bad of ["#", "#frag", "?img", "?", "./evidence/", "evidence", "."]) {
      const richIssues = validateHtmlPageText(page(`<img src="${bad}" alt="bad">`, snippet), { profile: "rich", baseDir: dir });
      assert.ok(richIssues.length > 0, `rich profile rejects bad src="${bad}"`);
      const staticIssues = validateHtmlPageText(page(`<a href="./evidence/a.png" target="_blank" rel="noopener noreferrer"><img src="${bad}" alt="bad"></a>`), { profile: "static", baseDir: dir });
      assert.ok(staticIssues.length > 0, `static profile rejects bad src="${bad}"`);
    }

    for (const badHref of ["?zoom", "#full", "./evidence/"]) {
      const richHrefIssues = validateHtmlPageText(page(`<a href="${badHref}" target="_blank" rel="noopener noreferrer"><img src="./evidence/a.png" alt="x"></a>`, snippet), { profile: "rich", baseDir: dir });
      assert.ok(richHrefIssues.length > 0, `rejects relative image <a> bad href="${badHref}"`);
      const staticHrefIssues = validateHtmlPageText(page(`<a href="${badHref}" target="_blank" rel="noopener noreferrer"><img src="./evidence/a.png" alt="x"></a>`), { profile: "static", baseDir: dir });
      assert.ok(staticHrefIssues.length > 0, `static rejects <a> bad image href="${badHref}"`);
    }

    // directory passed as the HTML page path returns clean File not found instead of EISDIR stack
    assert.deepEqual(validateHtmlPageFile(dir), [`File not found: ${dir}`]);
    assert.ok(validateGrillHtmlText(page('<section id="design-tree-context">c</section><a href="?zoom" target="_blank"><img src="?i" alt="x"></a>'), { mode: "ui", baseDir: dir }).length > 0, "grill wrapper also rejects query-only image src/href");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("lightbox close handler tests event target so toolbar and caption clicks do not close", () => {
  assert.ok(snippet.includes("var target = e.target;"), "close handler reads e.target");
  assert.ok(snippet.includes("target.id === 'hpd-lightbox' || target.id === 'hpd-lb-vp' || target.id === 'hpd-lb-inner'"), "backdrop check uses original target ids");
});


test("symlinked skill directory invocation still runs CLI main and prints output", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hpd-symlink-cli-"));
  try {
    const linkHpd = path.join(tmp, "linked-hpd");
    const linkGrill = path.join(tmp, "linked-grill");
    try {
      fs.symlinkSync(path.join(repoRoot, "skills", "html-page-discipline"), linkHpd, "dir");
      fs.symlinkSync(path.join(repoRoot, "skills", "grill-me-html"), linkGrill, "dir");
    } catch (e) {
      if (e.code === "EPERM" || e.code === "EACCES") return; // platforms without symlink privilege
      throw e;
    }
    const dir = path.join(tmp, "page");
    fs.mkdirSync(path.join(dir, "evidence"), { recursive: true });
    fs.writeFileSync(path.join(dir, "evidence", "a.png"), Buffer.from("89504e47", "hex"));
    const htmlPath = path.join(dir, "p.html");
    fs.writeFileSync(htmlPath, page('<img src="./evidence/a.png" alt="ok">', snippet));

    // Public validator through symlinked skill dir: must exit 0 AND print OK (never silent exit 0)
    const r1 = spawnSync(process.execPath, [path.join(linkHpd, "scripts", "validate-html-page.mjs"), htmlPath, "--profile", "rich"], { encoding: "utf8" });
    assert.equal(r1.status, 0, r1.stderr);
    assert.match(r1.stdout, /OK\s+/);

    // grill-me-html wrapper via symlinked dir pointing to its real sibling layout
    // Build a realistic sibling layout under tmp2 so ../../html-page-discipline resolves naturally
    const layout = path.join(tmp, "layout", "skills");
    fs.mkdirSync(layout, { recursive: true });
    const grillTarget = path.join(repoRoot, "skills", "grill-me-html");
    const hpdTarget = path.join(repoRoot, "skills", "html-page-discipline");
    fs.symlinkSync(grillTarget, path.join(layout, "grill-me-html"), "dir");
    fs.symlinkSync(hpdTarget, path.join(layout, "html-page-discipline"), "dir");
    const r2 = spawnSync(process.execPath, [path.join(layout, "grill-me-html", "scripts", "validate-html-page.mjs"), "--mode", "ui", htmlPath], { encoding: "utf8" });
    // rich html has <script> so grill static wrapper should FAIL (exit 1) AND print FAIL — proves main ran!
    assert.equal(r2.status, 1, `expected grill static wrapper to reject script page but got status=${r2.status}`);
    assert.match(r2.stderr, /FAIL\s+/);

    const staticHtmlPath = path.join(dir, "s.html");
    fs.writeFileSync(staticHtmlPath, page('<a href="./evidence/a.png" target="_blank" rel="noopener noreferrer"><img src="./evidence/a.png" alt="ok"></a>'));
    const r3 = spawnSync(process.execPath, [path.join(linkHpd, "scripts", "validate-html-page.mjs"), staticHtmlPath, "--profile", "static"], { encoding: "utf8" });
    assert.equal(r3.status, 0, r3.stderr);
    assert.match(r3.stdout, /OK\s+/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
