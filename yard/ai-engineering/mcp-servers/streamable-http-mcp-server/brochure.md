---
id: brochure-streamable-http-mcp-server
type: brochure
status: active
item_id: concept-streamable-http-mcp-server
tagline: "Host one central Yard over Streamable HTTP MCP with per-customer shelf curation and funnel analytics."
headline: "Scale SpecYard across an entire enterprise without duplicating Central Yard repositories."
summary: "Human product brochure for concept-streamable-http-mcp-server covering stateless HTTP MCP, CRM assortment filtering, and visitor funnel telemetry."
target_audience:
  - "VP Engineering & Platform Directors"
  - "Enterprise AI Architects"
  - "Internal Developer Platform Teams"
highlights:
  - "Serves all 7 read-only SpecYard MCP tools (/mcp) plus live human Product Showroom (/showroom) from one container"
  - "Applies per-customer and per-repo GitOps CRM assortment filtering across both MCP and Showroom views"
  - "Captures privacy-safe shop-funnel KPIs to reveal bestsellers and unmet catalog demand"
tags:
  - brochure
  - ai-engineering
  - mcp
  - http
  - crm
---

# Central Streamable HTTP MCP Server and Visitor Funnel — Product Showcase

## Executive Pitch

When dozens of product teams adopt a Central Yard, cloning or syncing catalog files onto every laptop creates version lag and leaves platform teams blind to which standards developers actually browse or adopt. `concept-streamable-http-mcp-server` turns SpecYard into a centralized, stateless HTTP MCP service: every customer repository sees only its curated assortment shelf, unpacks companion skills remotely, and feeds anonymized shop-funnel analytics back into the GitOps CRM.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Catalog Distribution** | Teams pull stale git submodules or local package snapshots | Central `POST /mcp` endpoint serves live catalog rules and remote `sync-skills` unpacking |
| **Shelf Relevance** | Python or Go teams wade through unrelated frontend or Node boxes | Per-customer `X-SpecYard-Customer` header enforces CRM `assortment-policy` shelves automatically |
| **Platform Observability** | Zero insight into which shops agents visit or where searches come up empty | Append-only JSONL funnel events roll up shop visits, conversion rates, and unmatched queries |

## What Is Inside the Box

- **Normative HTTP MCP Datasheet (`datasheet.md`):** Stateless per-request `McpServer` isolation, healthcheck (`GET /healthz`), payload size limits, and zero-PII funnel logging invariants.
- **Native Node HTTP Integration:** Uses built-in `node:http` + `StreamableHTTPServerTransport` with zero third-party web framework bloat.

## Adoption Impact

- **Zero Cross-Tenant State Leaks:** Fresh per-request transport instantiation prevents session bleed across concurrent enterprise teams.
- **Data-Driven Platform Roadmaps:** Bestseller rankings and unmatched demand queries tell platform teams exactly which Product Box to build next.
