## ADDED Requirements

### Requirement: Direct CLI invocation through symlinked skill paths executes main

When either `html-page-discipline`'s validator or `grill-me-html`'s validator wrapper is executed directly with `node <path>` where `<path>` traverses one or more directory or file symlinks (such as `~/.claude/skills/<name>/scripts/...`), the CLI entry point MUST detect direct execution by comparing resolved real paths and MUST run `main()` (printing `OK` or `FAIL` and exiting with code 0, 1, or 2), never exiting `0` silently without output. Importing the module from another script MUST still not trigger `main()`.

#### Scenario: Symlinked validator path prints result and exit code

- **WHEN** an agent runs `node <symlinked-skill-dir>/scripts/validate-html-page.mjs <page.html>` through a symlinked skill directory
- **THEN** the process executes validation and prints `OK` on stdout or `FAIL` on stderr with a non-zero exit code on invalid pages, never exiting 0 with empty stdout
