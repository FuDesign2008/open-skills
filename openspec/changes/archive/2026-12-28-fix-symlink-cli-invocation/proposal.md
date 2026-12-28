## Why

`html-page-discipline`'s validator and `grill-me-html`'s thin wrapper decided whether to run the CLI via `path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))`. When invoked through `~/.claude/skills/<name>/...` (a symlink managed by the installer), Node resolves `import.meta.url` to the real path while `argv[1]` stays the symlink path, so `main()` never ran: the validator exited `0` with empty stdout — a silent no-op on a quality gate.

## What Changes

- Both validator entry points resolve `fs.realpathSync` on both `process.argv[1]` and `import.meta.url` inside a `try/catch` fallback before comparing paths, so direct invocation through symlinked skill directories executes `main()` normally.
- Add regression tests invoking both entry points through symlinked skill directories and asserting non-empty `OK`/`FAIL` output.

## Impact

- Affected files: `skills/html-page-discipline/scripts/validate-html-page.mjs`, `skills/grill-me-html/scripts/validate-html-page.mjs`, `scripts/html-page-discipline.test.mjs`, spec `html-page-discipline`.
- No CLI flags, exit codes, exported API, or output message formats changed.
