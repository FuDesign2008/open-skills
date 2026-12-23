---
name: open-skills-router
version: "1.0.0"
user-invocable: true
description: "Lightweight skill router for explicit-only open-skills workflows and tools. Use when the user asks for a specialized workflow, queue, release, pixel-verify, or utility skill (「有哪些 skill」「选哪个工作流」「帮我路由 skill」「怎么触发」) or describes a task matching a disable-model-invocation skill. Do NOT use when a core model-invoked skill (e.g. solve-workflow, git-commit, git-conflict-resolve) already matches directly."
---

# Open Skills Router

Map natural-language user requests to explicit-only (`disable-model-invocation: true`) skills in `open-skills`. Keeping specialized workflows and niche utilities out of every turn's always-loaded system prompt saves context budget while preserving discoverability through this router.

## Routing Protocol

1. Match the user's intent against the category tables below.
2. When a single explicit skill clearly fits:
   - State the recommended skill name and why it fits in one sentence.
   - Ask the user to invoke `/<skill-name>` (or load it directly if the user explicitly confirms in the same turn).
3. When two skills are plausible (e.g. `solve-workflow` vs `opsx-solve-workflow`, or `jira-fix-workflow` vs `jira-fix-queue`), briefly contrast the single deciding criterion and let the user pick.
4. For everyday core tasks (general bug/feature solving, commits, conflict resolution, PR review, concept explanation, ambient web research), let the corresponding model-invoked skill handle it directly without routing here.

## Explicit-Only Skill Directory

### Heavy Workflows & Queues

| Skill | Use When |
|-------|----------|
| `opsx-solve-workflow` | Eight-stage PDCA with OpenSpec artifacts (`openspec/changes/`) |
| `jira-fix-workflow` | End-to-end single-ticket Jira bug fix (read → fix → verify → writeback) |
| `opsx-jira-fix-workflow` | Single-ticket Jira bug fix persisted as OpenSpec artifacts |
| `jira-fix-queue` | Batch multi-ticket Jira bug fixing via queue orchestration |
| `opsx-jira-fix-queue` | Batch multi-ticket OpenSpec-backed Jira bug fixing |
| `goal-driven-workflow` | Unattended multi-hour autonomous goal execution |
| `goal-driven-queue` | Multi-item sequential queue over child workflow engines |
| `perf-optimize-workflow` | Benchmark-driven performance optimization loop |
| `write-workflow` | Eight-stage structured document writing workflow |
| `brainstorm-workflow` | Design-to-plan brainstorming host before implementation |
| `evolution-review` | Data-driven portfolio / experiment selection review |

### Release, Ops & Cleanup

| Skill | Use When |
|-------|----------|
| `git-release-start` | Start a new release iteration and create a `release/*` branch |
| `git-release-finish` | Tag, merge, and close out a Git release branch |
| `git-branch-protect` | Inspect or modify protected-branch push/merge rules |
| `go-deploy` | Deploy a Go service |
| `session-cleanup` | End-of-conversation cleanup of temp files, servers, and worktrees |

### Specialized Debugging, UI & Research

| Skill | Use When |
|-------|----------|
| `android-webview-debug` | Toggle Android WebView remote debugging |
| `browser-debug-toolkit` | Browser DevTools / CDP runtime inspection and verification |
| `hybrid-debug` | Full-stack debugging across native shell + WebView/Electron + H5 |
| `upstream-dependency-debug` | Root-cause analysis inside a third-party library or framework |
| `figma-pixel-implement` | Implement UI strictly from Figma specs and exported assets |
| `figma-pixel-verify` | Measure running UI frames against Figma design specs |
| `competitive-research` | Layered competitive feature research across shipped products |
| `essence-diagnosis` | Deep first-principles root-cause diagnosis with debate |
| `multi-agent-debate` | Stress-test a hypothesis or crash analysis via multi-agent debate |
| `test-suite-ensure` | Detect tech stack and establish or repair a project test suite |

### Docs, Review & Retrospective

| Skill | Use When |
|-------|----------|
| `article-writer` | Write long-form Chinese technical/editorial articles |
| `tech-review-doc` | Convert a technical design doc into a product/QA-readable review doc |
| `html-explain` | Generate a lightweight standalone HTML explanation of an MR/diff |
| `grill-me-html` | HTML-first interactive design-tree grilling session |
| `learn-and-improve` | Structured retrospective and knowledge sedimentation after completion |
| `test-guide-from-code` | Generate a QA test guide from source code changes |
| `typescript-check` | Run focused TypeScript type-checking diagnostics |
| `think-big` | Broaden scope and explore ambitious architectural alternatives |

### Platform & Utilities

| Skill | Use When |
|-------|----------|
| `astrill-control` | Control Astrill VPN on macOS via menu-bar GUI |
| `macos-permission-align` | Align macOS Privacy & Security (TCC) permissions across apps |
| `fast-download` | Fast multi-connection large-file download via `aria2c` |
| `unbox-anything` | Unpack archives, containers, or packaged files |
| `jira-read` | Read and inspect Jira ticket details |
| `xquik-social-data` | Fetch public X/Twitter posts, accounts, and trends via Xquik |
