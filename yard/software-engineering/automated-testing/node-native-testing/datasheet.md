---
id: concept-node-native-testing
type: concept
status: active
version: "1.0.0"
scope: "tests/**"
summary: >-
  Zero-framework TypeScript verification using Node.js native type stripping,
  node:test, node:assert/strict, and child-process MCP stdio roundtrips.
tags:
  - testing
  - node-test
  - typescript
  - mcp
category: automated-testing
when_to_use:
  - "Node.js >= 22.18 TypeScript projects seeking fast, zero-dependency unit and integration tests"
  - "Verifying pure domain cores alongside real CLI and MCP stdio transport adapters"
when_not_to_use:
  - "Browser DOM component rendering suites requiring headless Chromium or jsdom"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages:
    - typescript
    - "@types/node"
  min_team_size: 1
  requires: []
  conflicts_with: []
---

# Zero-Dependency Verification With Node Native Test Runner

All automated unit, AST, compiler, and MCP `stdio` integration tests run directly on `.ts` sources using Node's built-in `node:test` runner and `node:assert/strict` without external test frameworks or bundler postinstall scripts. Follows [Closed-World Yard Signage, Price-Tag, and Datasheet Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Lowest possible cost (`4/20`): zero third-party test runner or transpiler dependencies | Requires Node.js `>= 22.18` with `rewriteRelativeImportExtensions` in `tsconfig.json` |
| Eliminates `esbuild`/`swc` native binary postinstall scripts in restricted CI environments | No built-in browser DOM simulation or snapshot magic |
| Identical runtime behavior between `node --test` and production Node execution | Assertions use explicit `node:assert/strict` calls rather than fluent `expect()` chains |

## Structural Datasheet

```mermaid
flowchart LR
  Runner["node --test tests/*.test.ts"] --> Unit["Pure Core Unit & AST Fixture Tests"]
  Runner --> Compiler["Deterministic Compiler Output Tests"]
  Runner --> Stdio["StdioClientTransport -> Live MCP Server Subprocess"]
```

```text
tests/
  specyard.test.ts      # Core validation, AST edge cases, yard merge, compiler & MCP stdio tests
```

## Mandatory Agent Rules

1. Test files MUST reside under `tests/**/*.test.ts` and import `test` from `node:test` and `assert` from `node:assert/strict`.
2. Projects adopting this concept MUST NOT add Jest, Vitest, Mocha, Chai, or `tsx` to `package.json`.
3. Temporary filesystem fixtures (such as multi-repo or central-yard test workspaces) MUST use `fs.mkdtemp` inside `os.tmpdir()` and clean up in a `finally` block.
4. MCP server tests MUST close the `Client` transport inside a `finally` block so child `stdio` processes never leak.

## DO and DON'T Examples

### DO: Use Built-In `node:test`, `node:assert/strict`, and `finally` Cleanup

```ts
import assert from "node:assert/strict";
import test from "node:test";

test("rejects unapproved package dependency", () => {
  assert.throws(() => checkReceipt(), /yardmaster-package-receipt/);
});
```

### DON'T: Introduce External Test Frameworks or Uncleaned Temp Directories

```ts
// VIOLATION: imports unauthorized third-party test runner outside the yard
import { describe, expect, it } from "vitest";
```
