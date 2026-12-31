---
id: brochure-shared-core-adapters
type: brochure
status: active
item_id: arch-shared-core-adapters
tagline: "One pure domain core driving CLI, stdio MCP, and HTTP transports without duplicated logic."
headline: "Keep domain intelligence 100% transport-free so CLI, MCP, and web adapters stay featherweight."
summary: "Human product brochure for arch-shared-core-adapters showcasing inward-only dependency rules, pure domain testing, and multi-transport reuse."
target_audience:
  - "Chief & Principal Architects"
  - "Backend & Tooling Tech Leads"
  - "Platform Engineering Teams"
highlights:
  - "Concentrates schemas, validators, and compilers inside a transport-agnostic src/core/ layer"
  - "Allows CLI, stdio MCP, and Streamable HTTP endpoints to share one authoritative implementation"
  - "Enables millisecond unit testing of business rules without booting servers or subprocesses"
tags:
  - brochure
  - software-engineering
  - architecture
  - hexagonal
---

# Shared Pure Core with Thin Transport Adapters — Product Showcase

## Executive Pitch

Multi-interface developer tools and services quickly rot when validation rules or business workflows are copy-pasted across CLI handlers, HTTP routes, and MCP tool callbacks. `arch-shared-core-adapters` establishes a clean hexagonal topology: all domain models, AST parsers, security audits, and compilers live in an inward-only `src/core/` engine wrapped by ultra-thin `src/cli/` and `src/mcp/` transport adapters.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Multi-Transport Parity** | CLI and HTTP/MCP endpoints drift into subtly different validation rules | Every transport delegates to the exact same pure `src/core/` functions |
| **Test Velocity** | Testing domain rules requires spinning up HTTP servers or CLI child processes | `90%+` of domain logic tests run in memory in milliseconds |
| **Transport Evolution** | Adding Streamable HTTP or a showroom CLI triggers invasive core rewrites | New adapters plug onto `src/core/` cleanly with zero domain regression risk |

## What Is Inside the Box

- **Normative Architecture Datasheet (`datasheet.md`):** Strict inward-only layer boundaries (`cli` / `mcp` -> `core`, never `core` -> `cli` / `mcp`), typed domain error contracts, and thin-adapter sizing rules.
- **Versioned Migration History (`1.0.0 -> 1.1.0`):** Proven seamless evolution path paired with automated architectural fitness scanning.

## Adoption Impact

- **Zero Behavior Drift Across Interfaces:** Guarantees identical governance decisions whether invoked from a terminal, CI runner, or remote MCP host.
- **Effortless AI Comprehension:** Predictable folder boundaries let coding agents locate domain logic vs. wire formatting immediately.
