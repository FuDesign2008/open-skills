import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  validateHtmlText,
  isNavigableHref,
  findBareIssueKeys,
} from "../skills/grill-me-html/scripts/validate-html-page.mjs";

const validatorPath = path.resolve("skills/grill-me-html/scripts/validate-html-page.mjs");

const page = (body, title = "Round 1") => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    :root { color-scheme: light dark; --bg: #fff; }
    @media (prefers-color-scheme: dark) { :root { --bg: #111; } }
  </style>
</head>
<body>
  <main>
    <section id="design-tree-context"><p>Context</p></section>
    ${body}
  </main>
</body>
</html>`;

test("linked Jira and MR references with new-tab anchors pass", () => {
  const html = page(`
    <p>Not blocking <a href="https://jira.example.com/browse/ABC-123" target="_blank" rel="noopener noreferrer">ABC-123</a>.</p>
    <p>Verify <a href="https://git.example.com/group/my-project/-/merge_requests/2647" target="_blank" rel="noopener noreferrer">MR !2647</a> first.</p>
  `);
  assert.deepEqual(validateHtmlText(html), []);
  assert.deepEqual(validateHtmlText(html, { mode: "ui" }).filter((i) => !i.includes("design-tree-context")), []);
});

test("empty, fragment, missing, or non-web href fails in both modes", () => {
  for (const snippet of [
    '<a href="#">ABC-123</a>',
    '<a href="#q2">ABC-123</a>',
    '<a href="">ABC-123</a>',
    "<a href=''>ABC-123</a>",
    "<a>ABC-123</a>",
    '<a href="javascript:alert(1)">ABC-123</a>',
    '<a href="https://">ABC-123</a>',
  ]) {
    const html = page(`<p>${snippet}</p>`);
    const roundIssues = validateHtmlText(html, { mode: "round" });
    const uiIssues = validateHtmlText(html, { mode: "ui" });
    assert.ok(roundIssues.some((i) => i.includes("href")), `round rejects ${snippet}`);
    assert.ok(uiIssues.some((i) => i.includes("href")), `ui rejects ${snippet}`);
  }
  assert.equal(isNavigableHref("https://localhost:8080/issues/1"), true);
  assert.equal(isNavigableHref("file:///Users/me/page.html"), true);
  assert.equal(isNavigableHref("#"), false);
});

test("bare issue keys in visible body text fail and list offending tokens", () => {
  const html = page("<p>Related to ABC-123 and <strong>XYZ-9</strong>; also ABC-123 again.</p>");
  const issues = validateHtmlText(html);
  assert.equal(issues.length, 1);
  assert.match(issues[0], /ABC-123/);
  assert.match(issues[0], /XYZ-9/);

  const tableHtml = page("<table><tr><td>Trade-off for PROJ-42</td></tr></table>");
  assert.ok(validateHtmlText(tableHtml).some((i) => i.includes("PROJ-42")));
});

test("anchors, code, pre, comments, head, and unlinked-ref are exempt from bare-key scan", () => {
  const html = page(`
    <!-- OLD-999 inside a comment -->
    <p><a href="https://jira.example.com/browse/LNK-1">LNK-1</a></p>
    <p><code>CODE-77</code> and <pre>PRE-88</pre></p>
    <span class="unlinked-ref">UNRES-10</span>
    <span class="muted unlinked-ref"><strong>NEST-11</strong></span>
  `, "TOPIC-999");
  assert.deepEqual(validateHtmlText(html), []);
  assert.deepEqual(findBareIssueKeys(html), []);
});

test("anchor href inside HTML comment is ignored", () => {
  const html = page("<!-- example of bad link: <a href=\"#\">OLD-1</a> --> <p>Clean text.</p>");
  assert.deepEqual(validateHtmlText(html), []);
});

test("common non-issue tokens and bare !iid do not trigger false positives", () => {
  const html = page("<p>Supports UTF-8, HTTP-2, and SHA-256; verify !2647 after review.</p>");
  assert.deepEqual(validateHtmlText(html), []);
});

test("CLI exits non-zero on unlinked issue key and zero on linked page", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gmh-links-"));
  try {
    const badFile = path.join(dir, "bad.html");
    const okFile = path.join(dir, "ok.html");
    fs.writeFileSync(badFile, page("<p>Check ABC-123</p>"));
    fs.writeFileSync(okFile, page('<p>Check <a href="https://jira.example.com/browse/ABC-123">ABC-123</a></p>'));

    const badRun = spawnSync(process.execPath, [validatorPath, "--mode", "round", badFile], { encoding: "utf8" });
    assert.equal(badRun.status, 1);
    assert.match(badRun.stderr, /ABC-123/);

    const okOut = execFileSync(process.execPath, [validatorPath, "--mode", "round", okFile], { encoding: "utf8" });
    assert.match(okOut, /^OK\s+/m);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("reference shell template passes its own round validator", () => {
  const shellHtml = fs.readFileSync("skills/grill-me-html/assets/round-shell.html", "utf8");
  assert.deepEqual(validateHtmlText(shellHtml, { mode: "round" }), []);
});

test("data-href, xlink:href, and decoy attributes cannot bypass real href check", () => {
  for (const snippet of [
    '<a data-href="https://jira.example.com/browse/ABC-1">ABC-1</a>',
    '<a xlink:href="https://jira.example.com/browse/ABC-1">ABC-1</a>',
    '<a data-href="https://jira.example.com/browse/ABC-1" href="#">ABC-1</a>',
    '<a title="href=https://example.com">ABC-1</a>',
  ]) {
    const issues = validateHtmlText(page(`<p>${snippet}</p>`));
    assert.ok(issues.some((i) => i.includes("href")), `rejects ${snippet}: ${JSON.stringify(issues)}`);
  }
});

test("greater-than signs inside quoted attributes or hrefs do not truncate tags", () => {
  const html = page(`
    <p><a title="Jump -> issue" href="https://jira.example.com/browse/ABC-1" target="_blank">ABC-1</a></p>
    <p><a href="https://example.com/search?q=a>b">ABC-2</a></p>
    <p><span title="a > b" class="unlinked-ref">ABC-123</span></p>
    <div title="1 > 0" data-note="PROJ-123">plain</div>
  `);
  assert.deepEqual(validateHtmlText(html), []);
});

test("unlinked-ref class matches exact class token only and handles nesting and unquoted values", () => {
  const passHtml = page(`
    <p><span class=unlinked-ref>ABC-1</span></p>
    <p><span class="muted unlinked-ref other">ABC-2</span></p>
    <p><span class="unlinked-ref"><span>ABC-123</span> DEF-456</span></p>
    <p><span class="unlinked-ref"><span class="unlinked-ref">IN-1</span> OUT-2</span></p>
  `);
  assert.deepEqual(validateHtmlText(passHtml), []);

  for (const cls of ["data-class", "not-unlinked-ref", "unlinked-ref-extra"]) {
    const attr = cls === "data-class" ? `data-class="unlinked-ref"` : `class="${cls}"`;
    const issues = validateHtmlText(page(`<span ${attr}>XYZ-99</span>`));
    assert.ok(issues.some((i) => i.includes("XYZ-99")), `does not exempt ${attr}`);
  }
});

test("self-closing non-void tags do not swallow following visible issue keys", () => {
  const html = page('<p><a href="https://example.com"/> See ABC-123 <a href="https://example.com/2">link</a></p>');
  assert.ok(validateHtmlText(html).some((i) => i.includes("ABC-123")));
});

test("isNavigableHref uses URL parsing and trims surrounding whitespace", () => {
  for (const bad of ["https://#frag", "https://?x=1", "https://:8080/path", "https://", "ftp://example.com/x", "#"]) {
    assert.equal(isNavigableHref(bad), false, `rejects ${bad}`);
  }
  for (const good of ["https://foo", " https://example.com/ABC-1 ", "https://localhost:8080/x", "file:///Users/me/page.html"]) {
    assert.equal(isNavigableHref(good), true, `accepts ${good}`);
  }
  const padded = page('<a href="\n  https://example.com/ABC-1  \n">ABC-1</a>');
  assert.deepEqual(validateHtmlText(padded), []);
});

test("malformed quotes or unclosed tags do not cause quadratic slowdown (ReDoS guard)", () => {
  const inputA = '<div class="' + "<p class='x'>item unlinked-ref text</p>".repeat(16000);
  const inputB = "<div ".repeat(30000);
  const start = performance.now();
  assert.doesNotThrow(() => findBareIssueKeys(inputA));
  assert.doesNotThrow(() => findBareIssueKeys(inputB));
  const elapsedMs = performance.now() - start;
  assert.ok(elapsedMs < 2000, `expected linear scan under 2s, took ${Math.round(elapsedMs)}ms`);
});

test("style and script contents are raw text and never parsed as markup or visible keys", () => {
  const html = page(`
    <style>/* <a> links */ .tag::before { content: "<a href='#'>CSS-1</a>"; }</style>
    <p>OK</p>
  `);
  assert.deepEqual(validateHtmlText(html), []);
  assert.deepEqual(findBareIssueKeys(`<script>var s = "<a href='#'>JS-99</a>";</script>`), []);
});

test("unquoted attribute value ending in slash is not self-closing per HTML5", () => {
  const html = page('<p><a href=https://example.com/>ABC-123</a></p>');
  assert.deepEqual(validateHtmlText(html), []);
  assert.deepEqual(validateHtmlText(page('<p><a href=https://example.com/ />ABC-123</a></p>')).length, 1);
});

test("a second a start tag implicitly closes an unclosed previous anchor", () => {
  const html = page('<p>See <a href="https://jira.example.com/browse/ABC-1">ABC-1 and <a href="https://jira.example.com/browse/DEF-2">DEF-2</a> plus GHI-3</p>');
  assert.deepEqual(findBareIssueKeys(html), ["GHI-3"]);
  assert.ok(validateHtmlText(html).some((i) => i.includes("GHI-3")));
});
