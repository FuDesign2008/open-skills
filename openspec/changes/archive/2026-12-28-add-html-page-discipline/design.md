# Design

## Context

HTML-native deliverables are pages whose own contract is to author HTML directly for human readers. In this repository, `grill-me-html` (static round and UI pages) and `html-explain` (static five-section MR/diff pages) are HTML-native hosts, whereas report-type deliverables (`tech-review-doc`, release reports, competitive research reports, evolution ledgers, etc.) intentionally deliver Markdown only.

Before this change:

- Hyperlink rules and bare-key scanning lived only in `grill-me-html`, mixing a linear tokenizer, anchor checks, and `grill-me-html`-specific readability/section checks in one script. Its CLI was also often written as cwd-relative `node skills/grill-me-html/scripts/validate-html-page.mjs`, which breaks when run from another directory or after global installation.
- Image rules (where screenshots live, relative vs `file://` vs base64 `src`, click-to-zoom without scripts vs in-page overlay) were not standardized.
- External repositories outside this library cannot always declare frontmatter `dependencies` on this library's skills, so they need a deterministic lookup order and an honest degradation label when the validator is not installed.

Constraints:

- Public repository de-identification: no internal platform names, domains, or Jira prefixes; examples use `example.com`, `git.example.com`, `jira.example.com`, and `ABC-123`.
- Repo `skill-dependency-direction` rule: shared callee must not maintain an integrator host-name inventory as a behavioral contract.
- Decoupled report format contract (`report-output-format`): report artifacts stay Markdown-only; no shared Markdown-to-HTML renderer and no artifact registry may reappear.
- `user-invocable: false` must not be combined with `disable-model-invocation: true`, and a `user-invocable: false` skill must be referenced by other skills.

## Goals / Non-Goals

**Goals:**

- Single source of truth for HTML-native hyperlink, image, and lightbox rules plus a zero-dependency read-only validator (ES module + CLI).
- Two zoom profiles: `static` (script-free `<a target="_blank">` image wrap) and `rich` (verbatim paste lightbox bound to `main img`).
- Thin host integrations via frontmatter `dependencies` (`grill-me-html` and `html-explain`), keeping all legacy `grill-me-html` link tests green without modifying them.
- Honest soft integration for external repositories via environment and global skill directory lookup with explicit unvalidated labels when unavailable.

**Non-Goals:**

- Rendering Markdown into HTML or converting Markdown reports to HTML pages.
- Classifying, registering, or tracking report artifacts.
- Running browser automation or pixel/DOM acceptance tests inside the validator.
- Changing `grill-me-html` or `html-explain` frontmatter `version` values or `package.json` version.

## Decisions

### HTML-native scope only; no Markdown-to-HTML rendering and no registry

The skill's Page Contract, validator, and snippet apply only to deliverables whose own contract is HTML. `SKILL.md`, `reference.md`, description `Do NOT use` boundary, and evals state positively that the skill does not render Markdown into HTML and keeps no artifact registry. The `report-output-format` main spec and contract test remain unmodified so their regression guards keep protecting the Markdown/HTML separation.

### Hard frontmatter dependencies inside the repo; explicit soft lookup outside

`grill-me-html` and `html-explain` declare `html-page-discipline` in frontmatter `dependencies`, so `scripts/install-skills.mjs` installs it transitively and both hosts abort with install commands when missing.

For external repositories integrating without hard frontmatter `dependencies`, `SKILL.md` specifies lookup order:

1. Skill directory: `HTML_PAGE_DISCIPLINE_DIR` → `~/.agents/skills/html-page-discipline` → `~/.claude/skills/html-page-discipline`.
2. Validator: `HTML_PAGE_VALIDATOR` → `<skill-dir>/scripts/validate-html-page.mjs`.
3. Paths are resolved relative to the installed skill directory, never cwd-relative `skills/...` alone.
4. When unavailable, the host still delivers the page, labels it unvalidated both in chat and visibly in the HTML, prints the install command `npx skills add FuDesign2008/open-skills -g --skill html-page-discipline --yes`, and never claims validation passed.

### Two profiles: `static` and `rich`

- `static` (default) forbids `<script>` tags and requires each content `<img>` wrapped in `<a href="<http(s)-or-relative>" target="_blank" rel="noopener noreferrer">`. Browsers block top-level `<a href="data:...">` navigation, so `data:` images fail static zoom even when `allowBase64` is enabled. Decorative images with `data-no-zoom` skip zoom wrapping but keep all `src` validity checks.
- `rich` permits `<script>` (still rejecting inline `on*=` handlers) and requires content images inside `<main>` plus `id="hpd-lightbox"` present whenever content images exist. Pages without content images (or with only `data-no-zoom` images) pass without the snippet.

### Relative-first image source with base64 last resort

Local screenshots are saved to disk beside the page (for example `evidence/`) and referenced by relative `src` (`./evidence/shot-1.png`), with stable `https://` URLs second. Relative paths are resolvable offline and avoid base64 bloat; `<img src="file:///...">` fails everywhere. Base64 `data:` `src` is off by default and enabled only by explicit `allowBase64: true` / `--allow-base64` in hosts that distribute one standalone HTML file without sibling files. Local existence checks strip query/hash and safely decode URI components before `path.resolve(baseDir, ...)`.

### Fixed paste-verbatim lightbox snippet

`assets/lightbox-snippet.html` generalizes the proven report lightbox IIFE and CSS with all ids and prefixes renamed from `r4-lb`/`lb-*` to `hpd-*` (root `id="hpd-lightbox"`), plus prev/next buttons, `ArrowLeft`/`ArrowRight` wrap-around navigation, `data-no-zoom` filtering, `img.alt`/`figcaption`/index caption priority, previous `body.style.overflow` restoration, and scoped `#hpd-lightbox` CSS variables with `color-scheme: light dark` and `@media (prefers-color-scheme: dark)` overrides.

Pasting verbatim (never editing ids or splitting blocks) guarantees `img.src` overlay loading works identically for relative, `https://`, and base64 images, and gives the validator one reliable marker (`id="hpd-lightbox"`). The overlay's own `<img id="hpd-lb-img">` has no static `src` and is excluded from content-image `src` checks because it lives inside `#hpd-lightbox`.

### Validator API and legacy wrapper compatibility

The shared validator ports `grill-me-html`'s linear-time tokenizer unchanged (quote-aware tag scanning, comment/declaration skipping, rawtext `<style>`/`<script>` body skipping, HTML5 unquoted slash self-closing rule) and its exact bare-key algorithm (`EXEMPT_TEXT_CONTAINERS`, exact `unlinked-ref` class token, implicit close on nested `<a>`, `NON_ISSUE_KEY_PREFIXES`).

Anchor and image checks run in a stack-based pass that records `<a>` ancestry (`hasImg`, `href`, `target`), `<main>` containment, and `#hpd-lightbox` containment:

- Non-image `<a>` requires `isNavigableHref` (`http(s)://` with hostname, `file://` with pathname), which already rejects `#fragment` and decoy `data-href`/`xlink:href`.
- When `allowRelativeImageHref` (default `true`) and `<a>` wraps `<img>`, a relative `href` (no leading `#` or scheme `xxx:`) is also accepted and checked on disk if `baseDir` is set.
- `requireTargetBlank` (default `true`) checks `target="_blank"` on `http(s)` anchors. Static image-zoom `<a>` wrappers always require `target="_blank"` independently of `requireTargetBlank`.

`grill-me-html/scripts/validate-html-page.mjs` becomes a thin wrapper importing `../../html-page-discipline/scripts/validate-html-page.mjs` (2 levels up resolves from `.../skills/grill-me-html/scripts/` to `.../skills/html-page-discipline/scripts/` in both repo and global installs). It passes `profile: "static"`, `allowBase64: false`, `requireTargetBlank: false` (preserving legacy non-image `<a>` behavior), `allowRelativeImageHref: true`, `requireMain: true`, `requireTokens: true`, plus `mode === "round"` `#design-tree-context` check, keeping legacy exports, message prefixes (`Anchor tags must have`, `Unlinked issue-like reference(s)`, `<script>`, `event handler`), and CLI stderr/stdout conventions. Image checks run whenever `<img>` is present in either `round` or `ui` mode.

## Risks / Trade-offs

- **Relative `<a href>` widened only on image wrappers**: non-image `<a href="./x">` still fails; legacy tests asserting relative hrefs do not exist for image wrappers, and all 17 legacy link tests pass unmodified.
- **`openspec validate --strict --all` baseline failures**: the repository has pre-existing strict warnings/failures on older specs with `openspec` 1.14.3 (49 failing items at base commit `a20c31b`). Our change ensures `html-page-discipline` and `grill-me-html` specs pass strict validation, fixes `html-explain` main spec's `TBD` Purpose so it passes strict validation too, and introduces zero new validation failures.
