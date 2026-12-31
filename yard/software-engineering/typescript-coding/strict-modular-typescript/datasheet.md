---
id: concept-strict-modular-typescript
type: concept
status: active
version: "1.0.0"
scope: "src/**/*.ts"
summary: >-
  Reusable TypeScript coding standard enforcing strict boundary typing, pure core
  functions, 250-line file limits, structured errors, and explicit ESM imports.
tags:
  - typescript
  - coding-rules
  - esm
  - type-safety
  - modularity
category: typescript-coding
when_to_use:
  - "TypeScript Node.js codebases maintained collaboratively by humans and AI coding agents"
  - "Projects prioritizing deterministic unit testability, small scannable modules, and zero runtime type surprises"
when_not_to_use:
  - "Throwaway one-off migration scripts where strict modular boundaries add unnecessary ceremony"
cost:
  complexity: 2
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages: []
  min_team_size: 1
  requires: []
  conflicts_with: []
---

# Strict Modular TypeScript Coding Rules

This datasheet defines the mandatory TypeScript coding discipline for clean, AI-scannable, and deterministic Node.js ESM modules, bundled with a baseline `files/tsconfig.strict.json` template. It follows [Closed-World Yard Signage, Price-Tag, and Datasheet Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Eliminates runtime `undefined` and `any` bugs via boundary parsing and `noUncheckedIndexedAccess` | Requires explicit type annotations on exported function signatures |
| `250`-line file cap ensures any `.ts` module fits into a single AI read window without truncation | Large features must be split cleanly into cohesive focused modules |
| Pure core functions and structured domain errors make debugging and testing deterministic | Forbids convenient deep `fs` or `process.exit` calls inside domain helpers |

## Structural Datasheet

```mermaid
flowchart LR
  Edge["Edge I/O Module (fs, stdio, process)"] --> Parse["Typed Boundary Parse"]
  Parse --> Pure["Pure Domain Functions (<= 250 lines/file, readonly inputs)"]
  Pure --> Result["Typed Return Value or Structured Domain Error"]
  Result --> Edge
```

```text
src/
  <layer>/
    <focused-module>.ts   # Single responsibility, <= 250 lines, explicit node: & .ts ESM imports
```

## Mandatory Agent Rules

1. **Zero Type Backdoors:** Code MUST compile under `strict: true` and `noUncheckedIndexedAccess: true`. Authors MUST NOT use `any`, `@ts-ignore`, `@ts-expect-error`, or unvalidated `as` type assertions on external data.
2. **Explicit Export Contracts:** Every exported function and class method MUST declare explicit parameter types and an explicit return type (`readonly` inputs preferred where mutation is unnecessary).
3. **Pure Core vs. Edge I/O:** Domain transformation, validation, and compilation functions MUST remain pure (deterministic output from arguments alone) and MUST NOT access `node:fs`, `process.env`, `process.argv`, or `process.exit`.
4. **AI-Scannable Module and Function Size:** No `.ts` source file MAY exceed `250` lines. Functions SHOULD stay concise (< 50 lines) and use flat early-return guards rather than deeply nested `if/else` trees.
5. **Structured Error Context:** Code MUST NOT use empty `catch` blocks or `throw "string"`. Domain and validation errors MUST extend `Error` and expose structured diagnostic fields (such as `file`, `line`, `rule`, and actionable `message`).
6. **ESM and Import Hygiene:** Node.js built-in modules MUST use the `node:` protocol prefix (e.g., `node:fs/promises`, `node:path`). Modules MUST import concrete files directly (with `.ts` extension under `rewriteRelativeImportExtensions`) and MUST NOT introduce circular dependencies or barrel (`index.ts`) re-export chains.

## DO and DON'T Examples

### DO: Pure Exported Function With Explicit Return Type and Guard Clauses

```ts
import path from "node:path";

export function resolveShopIdentifier(relativePath: string): { sector: string; shop: string } {
  const segments = relativePath.replace(/\\/g, "/").split("/").filter(Boolean);
  if (segments.length < 3) {
    throw new ShopPathError(relativePath, "Expected yard/<sector>/<shop>/ layout.");
  }
  return { sector: segments[1]!, shop: segments[2]! };
}
```

### DON'T: Implicit `any` Casts, Hidden File I/O, or Barrel Imports

```ts
// VIOLATION: missing return type, unvalidated `as` cast, and hidden sync I/O inside domain helper
import { helper } from "./utils/index.ts";
export function loadShop(p: string) {
  return JSON.parse(fs.readFileSync(p, "utf8")) as any;
}
```
