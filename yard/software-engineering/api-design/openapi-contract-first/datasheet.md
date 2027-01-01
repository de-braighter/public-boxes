---
id: concept-openapi-contract-first
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{api,openapi,src}/**"
summary: >-
  Contract-first OpenAPI 3.1 HTTP API standard enforcing RFC 9457 Problem Details
  errors, cursor pagination, and Idempotency-Key mutation safety.
tags:
  - software-engineering
  - api-design
  - openapi
  - rest
  - problem-details
category: api-design
when_to_use:
  - "Customer-facing, partner, or internal microservice HTTP/REST APIs requiring stable client contracts"
  - "Teams generating typed API clients and request validators from an authoritative OpenAPI 3.1 specification"
when_not_to_use:
  - "Internal CLI-only libraries or stdio MCP tools that expose zero HTTP endpoints"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 2
constraints:
  allowed_stacks:
    - typescript-node
    - python
    - go
    - dotnet
    - rust
    - java
  allowed_packages: []
  min_team_size: 1
  requires: []
  conflicts_with: []
---

# OpenAPI 3.1 Contract-First Design and RFC 9457 Problem Details

This Product Box standardizes HTTP/REST service contracts around an authoritative OpenAPI 3.1 specification (`files/openapi-problem-details.starter.yaml`), consistent RFC 9457 `application/problem+json` error responses, opaque cursor pagination, and `Idempotency-Key` protection on state-mutating `POST`/`PATCH` endpoints. It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Frontend, mobile, and backend AI agents share one unambiguous OpenAPI 3.1 contract before coding | Endpoint additions require updating the OpenAPI specification prior to handler code |
| RFC 9457 `application/problem+json` eliminates ad-hoc `{ error }` vs. `{ message }` guesswork | Legacy clients expecting bespoke 200-OK error wrappers need an adapter migration |
| Cursor pagination and `Idempotency-Key` headers prevent duplicate charges and deep-offset DB scans | Stateful idempotency requires storing request fingerprints for a bounded TTL window |

## Structural Datasheet

```mermaid
flowchart LR
  Spec["openapi.yaml (OpenAPI 3.1 Contract)"] --> Validate["Request Boundary Validator"]
  Validate --> Handler["Idempotent Domain Command / Cursor Query"]
  Handler --> Problem["2xx Typed Payload | 4xx/5xx RFC 9457 Problem Details"]
```

## Mandatory Agent Rules

1. **Author or Update `openapi.yaml` Before Implementing Route Handlers:** Teams MUST define every path, status code, request schema, and response schema in OpenAPI 3.1 with explicit `operationId` and property descriptions before writing route handlers.
2. **Return RFC 9457 `application/problem+json` on All `4xx`/`5xx` Errors:** Error responses MUST include `type`, `title`, `status`, `detail`, and request `instance` (or `trace_id`), and MUST NOT leak raw stack traces or internal SQL errors.
3. **Paginate Collections With Opaque Cursors (`cursor` + `limit`):** Collection endpoints MUST bound `limit` with an explicit server maximum (for example `<= 100`) and MUST NOT expose unbounded list responses or slow `OFFSET` pagination on high-cardinality tables.
4. **Support `Idempotency-Key` on Non-Idempotent Mutations:** Payment, order, or provisioning `POST` operations MUST require or honor `Idempotency-Key` so client network retries never duplicate side effects.

## DO and DON'T Examples

### DO: Return Standardized RFC 9457 `application/problem+json` Responses

```json
{
  "type": "https://errors.example.com/insufficient-funds",
  "title": "Insufficient Funds",
  "status": 422,
  "detail": "Account balance cannot cover the requested transfer amount.",
  "instance": "/v1/transfers/9f1c2e"
}
```

### DON'T: Return HTTP `200 OK` Wrappers Around Failures or Unbounded Arrays

```json
{
  "success": false,
  "err": "Error: relation 'orders' stack trace at line 412..."
}
```
