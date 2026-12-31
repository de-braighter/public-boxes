---
id: shop-cli-tooling
type: shop
status: active
sector: software-engineering
scope: "src/cli/**"
summary: >-
  Governs command-line runtime execution, zero-build Node TypeScript entrypoints,
  deterministic exit codes, and backtick-safe cross-shell file payload I/O.
when_to_visit: >-
  Before building or refactoring CLI commands, npm bin entrypoints, argument
  parsers, or automation scripts passing multiline Markdown or JSON payloads.
when_not_to_visit: >-
  For stdio JSON-RPC MCP servers (mcp-servers), general domain module layering
  (application-architecture), or subprocess security bans (security-boundaries).
tags:
  - shop
  - software-engineering
  - cli
  - typescript
  - nodejs
---

# CLI Tooling Specialist Shop (`software-engineering/cli-tooling`)

Welcome to the specialist shop for **Command-Line Interface (CLI) Engineering**. Repositories building developer or CI command-line tools select their execution runtime, argument-handling discipline, and cross-shell payload I/O patterns here.

## Advisor Triage Questions

1. **Is the CLI written in TypeScript on Node.js `>= 22.18`?** Choose `concept-native-node-typescript-cli` to execute `src/cli/*.ts` directly via native type-stripping without `tsx`/`ts-node` while emitting standard `.js` binaries via `rewriteRelativeImportExtensions: true`.
2. **Does the CLI accept or forward multiline Markdown, commit bodies, or code blocks?** Always accept `--<name>-file` UTF-8 paths and stage temporary subprocess payloads via `os.tmpdir()` files rather than inline shell strings.
