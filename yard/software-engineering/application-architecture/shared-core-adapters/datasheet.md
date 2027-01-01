---
id: arch-shared-core-adapters
type: architecture
status: active
version: "1.1.1"
releases:
  - version: "1.1.1"
    from_version: "1.1.0"
    policy: optional
    tier: no-op
  - version: "1.1.0"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "src/**"
summary: >-
  Shared pure TypeScript domain core exposed through thin CLI and MCP stdio
  transport adapters without duplicated business logic.
tags:
  - architecture
  - typescript
  - cli
  - mcp
  - ports-and-adapters
category: application-architecture
when_to_use:
  - "Developer tools and workbenches exposing both a CLI and an MCP server from one codebase"
  - "Local-first repositories reading filesystem specifications without external databases"
when_not_to_use:
  - "Multi-tenant cloud backends requiring independent horizontal scaling per transport"
  - "Polyglot systems split across multiple runtime languages"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 2
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-zod-frontmatter-validation
  conflicts_with:
    - arch-microservices
---

# Shared Core with Thin CLI and MCP Adapters

This architecture isolates specification parsing, validation, yard querying, and target compilation inside a pure domain core (`src/core/`), while keeping the CLI (`src/cli/`) and MCP server (`src/mcp/`) as thin I/O adapters. It follows [Closed-World Yard Signage, Price-Tag, and Datasheet Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Single source of truth for validation, yard queries, and target rendering | All adapters share a single Node.js runtime and release artifact |
| Pure core functions are unit-testable without spawning CLI or MCP processes | Strict import discipline is required to keep transport code out of `src/core/` |
| Zero external infrastructure (`stdio` transport + local filesystem) | Not designed for distributed multi-service deployments |

## Structural Datasheet

```mermaid
flowchart TD
  CLI["src/cli/ (CLI Adapter)"] --> Core["src/core/ (Pure Domain Core)"]
  MCP["src/mcp/ (MCP Server Adapter)"] --> Core
  Core --> Schema["src/core/schema/ (Zod & AST Contracts)"]
  Core --> Loader["src/core/catalog/ (Manifest, Briefs, Blueprints & Yard Loader)"]
  Core --> Compiler["src/core/compiler/ (Lean AGENTS.md & Native MCP Renderers)"]
```

```text
src/
  core/
    schema/       # Zod schemas and Markdown AST inspection
    catalog/      # Filesystem loader, yard merger, and advisor queries
    compiler/     # Pure target generators (AGENTS.md, Antigravity, Claude, Codex)
  cli/
    index.ts      # Argument parsing, console formatting, exit codes
  mcp/
    server.ts     # @modelcontextprotocol/sdk tool registrations over stdio
```

## Mandatory Agent Rules

1. Modules under `src/core/` MUST NOT import from `src/cli/`, `src/mcp/`, or `@modelcontextprotocol/sdk`.
2. Target compilers in `src/core/compiler/` MUST accept parsed data structures and return deterministic file artifacts before writing to disk.
3. Transport adapters (`src/cli/` and `src/mcp/`) MUST delegate all specification parsing, filtering, and validation to `src/core/`.
4. The MCP adapter (`src/mcp/`) MUST write logs only to `stderr` so `stdout` remains reserved exclusively for JSON-RPC `stdio` frames.

## DO and DON'T Examples

### DO: Delegate From Adapter to Pure Core

```ts
// src/mcp/server.ts
const rules = getRepositoryActiveRules(wb.manifest, wb.specs, repoId);
return { content: [{ type: "text", text: JSON.stringify(rules, null, 2) }] };
```

### DON'T: Parse Markdown Directly Inside an Adapter

```ts
// src/mcp/server.ts - VIOLATION: bypasses src/core/ loader and schema validation
const raw = fs.readFileSync("yard/software-engineering/typescript-coding/shop.md", "utf8");
```
