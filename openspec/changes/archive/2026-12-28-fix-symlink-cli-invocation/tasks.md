## 1. Fix symlink-safe CLI detection
- [x] Resolve real paths on both `process.argv[1]` and `import.meta.url` in both validators

## 2. Regression tests and verification
- [x] Add symlink invocation tests asserting non-empty OK/FAIL output
- [x] Run `npm test` and CI-pinned OpenSpec validation
