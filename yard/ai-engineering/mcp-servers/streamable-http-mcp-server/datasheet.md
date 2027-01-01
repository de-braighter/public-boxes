---
id: concept-streamable-http-mcp-server
type: concept
status: active
version: "1.2.1"
releases:
  - version: "1.2.1"
    from_version: "1.2.0"
    policy: optional
    tier: no-op
  - version: "1.2.0"
    from_version: "1.1.0"
    policy: optional
    tier: no-op
  - version: "1.1.0"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "src/mcp/**"
summary: >-
  Stateless central MCP server over Node HTTP and StreamableHTTPServerTransport
  with Bearer-protected /mcp advisor tools, live /showroom HTML views, /healthz, and funnel observers.
tags:
  - ai-engineering
  - mcp
  - streamable-http
  - yard-crm
  - typescript
category: mcp-transports
when_to_use:
  - "Central multi-team MCP advisor servers exposing a shared Yard catalog and recording storefront visitor funnel KPIs"
  - "Containerized or internal-network MCP deployments accessed via HTTP URL rather than local child-process spawning"
when_not_to_use:
  - "Offline single-developer workstations where zero-port local stdio spawning is simpler (use concept-stdio-mcp-server)"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 2
  token_footprint: 2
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

# Central Streamable HTTP MCP Server With Passive Visitor-Funnel Observer

This product box packages SpecYard's central remote MCP server pattern using `@modelcontextprotocol/sdk`'s `StreamableHTTPServerTransport` over built-in `node:http` — keeping `src/mcp/**` 100% read-only while emitting passive visitor-funnel telemetry through an injected domain observer. It ships `files/streamable-http-mcp-server.skeleton.ts` and follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Zero extra HTTP framework packages (`node:http` + `@modelcontextprotocol/sdk` only) | Requires hosting an HTTP port and network/TLS ingress in multi-team environments |
| Stateless per-request `StreamableHTTPServerTransport` scales horizontally without sticky sessions | Cannot hold in-memory per-client state across separate HTTP calls |
| Passive observer callback captures shop visits, comparisons, and demand gaps without mutating inside `src/mcp/**` | High-frequency visitor events must buffer to append-only JSONL before aggregating into GitOps CRM |

## Structural Datasheet

```mermaid
flowchart LR
  Clients["Remote Agent Hosts"] -- "POST /mcp (x-specyard-customer)" --> HttpNode["node:http + StreamableHTTPServerTransport (sessionIdGenerator: undefined)"]
  HttpNode --> McpFactory["Shared Read-Only McpServer Factory (src/mcp/**)"]
  McpFactory -- "Injected onVisitorEvent Callback" --> Sink["Append-Only Visitor Funnel Sink (Outside src/mcp/**)"]
```

## Mandatory Agent Rules

1. **Use Stateless `StreamableHTTPServerTransport` Per Request:** Stateless advisor servers MUST instantiate `new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })` per `/mcp` request and close both transport and server handle cleanly when the HTTP response closes.
2. **Preserve Read-Only Purity Inside `src/mcp/**`:** HTTP MCP adapter modules under `src/mcp/**` MUST NOT perform direct filesystem writes or spawn child processes; emit visitor analytics exclusively through an injected observer callback handled in `src/core/**` or `src/cli/**`.
3. **Expose Lightweight `/healthz` and Optional Read-Only `/showroom` Routes:** HTTP servers MUST respond `200 OK` (`{"status":"ok"}`) on `GET /healthz` for container readiness checks, MAY serve read-only CSP-hardened HTML catalog views on `GET /` and `GET /showroom` (with optional `--protect-showroom` customer auth and CRM `?customer=<id>` assortment filtering), and MUST return `404` JSON on unknown routes.
4. **Describe Every Zod Input and Set `readOnlyHint: true`:** Servers MUST share the same Zod `.describe(...)` parameter schemas and `{ readOnlyHint: true, destructiveHint: false, openWorldHint: false }` annotations across `stdio` and `Streamable HTTP` transports.
5. **Enforce SHA-256 Customer-Bound Bearer Authentication on Multi-Tenant Deployments:** When serving curated CRM assortments or binding non-loopback network interfaces, servers MUST verify `Authorization: Bearer <token>` using timing-safe SHA-256 comparison against registered customer digests, reject missing/invalid tokens with `401` and mismatched `X-SpecYard-Customer` headers with `403`, and permit unauthenticated mode strictly on loopback (`127.0.0.1` / `::1`) via an explicit opt-in flag.

## DO and DON'T Examples

### DO: Stateless `StreamableHTTPServerTransport` With Injected Observer Callback

```ts
const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
const mcpServer = await createReadOnlyMcpServer({ onVisitorEvent });
response.on("close", () => {
  void transport.close();
  void mcpServer.close();
});
await mcpServer.connect(transport);
await transport.handleRequest(request, response);
```

### DON'T: Write Files Directly Inside `src/mcp/**` or Log Diagnostics to `stdout`

```ts
// Prohibited inside src/mcp/**: direct fs.appendFile breaks the read-only MCP boundary!
await fs.appendFile("visitors.jsonl", JSON.stringify(request.headers));
console.log("Handled HTTP MCP call");
```
