---
id: concept-zero-trust-api-auth
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{src,api}/**"
summary: >-
  Deny-by-default API authentication and object-level authorization standard
  preventing JWT confusion, privilege escalation, and BOLA data leaks.
tags:
  - software-engineering
  - api-design
  - authentication
  - authorization
  - zero-trust
category: api-design
when_to_use:
  - "Multi-user or multi-tenant HTTP APIs, GraphQL resolvers, and RPC services handling protected domain resources"
  - "Services verifying OIDC/JWT access tokens or scoped service-to-service credentials"
when_not_to_use:
  - "Strictly public static asset servers with zero user accounts, tenants, or protected operations"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 1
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

# Zero-Trust API Authentication and Object-Level Authorization (BOLA Defense)

Broken Object Level Authorization (OWASP API1:2023 — BOLA) is the #1 vulnerability in AI-generated backend code: an endpoint checks that a caller is logged in, then fetches `SELECT * FROM invoices WHERE id = :id` without verifying tenant or owner binding. This Product Box enforces deny-by-default authentication, pinned JWT/OIDC verification (`iss`, `aud`, `exp`, explicit asymmetric algorithms), and mandatory object-level policy guards (`files/auth-policy-guard.starter.ts`). It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Eliminates BOLA cross-tenant leaks by scoping queries and policy guards to verified principal context | Every domain repository query must accept an explicit `AuthenticatedPrincipal` or `tenantId` |
| Deny-by-default route registration prevents newly added endpoints from shipping unauthenticated | Public health or webhook routes must declare explicit opt-in public annotations |
| Strict `iss`, `aud`, `exp`, and algorithm allowlists block `alg: none` and cross-service token replay | Requires consistent audience and scope naming across identity providers |

## Structural Datasheet

```mermaid
flowchart LR
  Request["Inbound HTTP Request"] --> Verify["Token Verifier (Pinned Alg + iss + aud + exp)"]
  Verify --> Scope["Route Scope Guard (Deny-by-Default)"]
  Scope --> Bola["Tenant & Object Ownership Policy Check"]
  Bola --> Store["Tenant-Scoped Domain Query"]
```

## Mandatory Agent Rules

1. **Enforce Deny-by-Default Route Authentication:** Routers MUST require authenticated principal resolution on every route unless explicitly allowlisted as a public probe (`/healthz`) or signature-verified webhook.
2. **Pin Token Algorithms, Issuer, and Audience:** Token verifiers MUST verify `iss`, `aud`, `exp`, and an explicit asymmetric algorithm allowlist (such as `RS256` or `ES256`), and MUST NOT trust unverified JWT payloads or accept `alg: "none"`.
3. **Never Trust Client-Supplied Tenant or User IDs Over Token Claims:** Handlers MUST derive `actorId` and `tenantId` from the verified authentication token, or assert equality/admin permission before reading or mutating any target record.
4. **Scope Data Queries by Tenant Ownership:** Queries MUST include `tenant_id` (or owner predicate) directly inside database lookup/mutation clauses so cross-tenant IDs fail closed (`404` or `403`).

## DO and DON'T Examples

### DO: Scope Resource Lookups to the Verified Principal's Tenant and Scope

```ts
const principal = requireScope(verifiedPrincipal, "invoices:read");
const invoice = await invoiceRepository.findByIdAndTenant({
  invoiceId: params.id,
  tenantId: principal.tenantId,
});
```

### DON'T: Fetch Records by Raw Path ID Alone After Checking Only "Is Logged In"

```ts
// Vulnerable to BOLA: any logged-in user can enumerate another tenant's invoice ID!
if (!request.user) throw new UnauthorizedError();
return invoiceRepository.findById(request.params.id);
```
