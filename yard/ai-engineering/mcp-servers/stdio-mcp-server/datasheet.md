---
id: concept-stdio-mcp-server
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "src/mcp/**"
summary: >-
  Thin read-only stdio MCP server pattern authorizing @modelcontextprotocol/sdk,
  enforcing stdout JSON-RPC purity, progressive tool cascades, and plugin cwd mounting.
tags:
  - ai-engineering
  - mcp
  - stdio
  - progressive-disclosure
  - typescript
category: mcp-transports
when_to_use:
  - "Local developer tools, advisors, and domain catalogs mounted into Antigravity, Claude Code, and Codex over stdio"
  - "Workbenches exposing a shared pure domain core to AI agents without opening local HTTP ports"
when_not_to_use:
  - "Remote multi-tenant SaaS MCP endpoints requiring OAuth HTTP/SSE horizontal scaling"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages:
    - "@modelcontextprotocol/sdk"
  min_team_size: 1
  requires:
    - concept-zod-frontmatter-validation
    - concept-agent-security-boundaries
  conflicts_with: []
---

# Read-Only Stdio MCP Server With Progressive Tool Cascade

This product box packages SpecYard's battle-tested stdio MCP server engineering pattern (`@modelcontextprotocol/sdk`), combining `stdout` JSON-RPC framing purity, Zod-described read-only tools, progressive disclosure cascades, and cross-agent plugin `cwd` mounting. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Zero open network sockets or auth servers; host agent manages process lifecycle automatically | Scoped to local workstation processes spawned by the MCP client |
| Static `stdout` purity gate eliminates protocol-crashing `console.log` accidents before runtime | All startup and diagnostic logs must target `process.stderr.write` or `console.error` |
| Progressive tool cascade (`index -> compare -> detail`) slashes per-turn context consumption | Requires designing 2–3 focused tools rather than one monolithic dump endpoint |

## Structural Datasheet

```mermaid
flowchart LR
  Client["MCP Host (Antigravity / Claude / Codex)"] -- "stdin/stdout JSON-RPC" --> McpAdapter["src/mcp/server.ts (Thin Transport Adapter)"]
  McpAdapter -- "Diagnostics" --> Stderr["process.stderr"]
  McpAdapter -- "Pure Calls" --> DomainCore["src/core/** (Domain Logic)"]
  PluginCfg[".agents/plugins/{name}/mcp_config.json"] -- "cwd: ../../.." --> McpAdapter
```

## Mandatory Agent Rules

1. **Reserve `stdout` Exclusively for JSON-RPC:** Modules under `src/mcp/**` MUST NEVER invoke `console.log`, `console.info`, `console.debug`, `console.dir`, `console.table`, or `process.stdout.write`. Write operational diagnostics exclusively to `process.stderr.write` (or `console.error`).
2. **Keep `src/mcp/**` a Thin Transport Adapter:** MCP server modules MUST delegate business logic, parsing, and validation to `src/core/**` functions rather than duplicating domain logic inside tool callbacks.
3. **Describe Every Tool Input Parameter With Zod:** Every Zod property in an MCP tool parameter schema MUST chain `.describe(...)` so LLM hosts understand parameter semantics without guessing, and every read-only tool MUST pass `{ readOnlyHint: true, destructiveHint: false, openWorldHint: false }`.
4. **Design Progressive Disclosure Cascades:** Servers SHOULD expose compact triage/index tools first and fetch full Markdown/code payloads by ID in dedicated detail tools.
5. **Emit Workspace-Relative `cwd` in Nested Plugin Configs:** When mounting a stdio MCP server from a nested plugin directory (such as `.agents/plugins/<name>/mcp_config.json`), compilers MUST emit a POSIX relative `cwd` pointing back to the workspace root so relative entrypoints and manifests resolve identically across hosts.

## DO and DON'T Examples

### DO: `stderr` Diagnostics, Described Zod Inputs, and Read-Only Hints

```ts
server.tool(
  "get_datasheet",
  "Load the normative assembly datasheet for an active yard item.",
  { id: z.string().min(1).describe("Unique kebab-case yard item ID") },
  { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  async ({ id }) => {
    const datasheet = await loadItemDatasheet(workspaceRoot, id);
    return { content: [{ type: "text", text: JSON.stringify(datasheet, null, 2) }] };
  },
);
process.stderr.write("[mcp] Server connected over stdio.\n");
```

### DON'T: Pollute `stdout` With Banner Logs or Undescribed Inputs

```ts
// Prohibited: corrupts the JSON-RPC stream on stdout and omits .describe()!
console.log("Starting MCP server...");
server.tool("dump_all", { q: z.string() }, async () => ({ content: [] }));
```
