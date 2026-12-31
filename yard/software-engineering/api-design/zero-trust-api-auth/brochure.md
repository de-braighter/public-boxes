---
id: brochure-zero-trust-api-auth
type: brochure
status: active
item_id: concept-zero-trust-api-auth
tagline: "Deny-by-default authentication and BOLA-proof tenant guards for every API endpoint."
headline: "Close the #1 OWASP API vulnerability — cross-tenant object enumeration — by design."
summary: "Human product brochure for concept-zero-trust-api-auth covering JWT/OIDC claim verification, deny-by-default scopes, and object-level BOLA defense."
target_audience:
  - "Application Security & IAM Architects"
  - "SaaS Backend Tech Leads"
  - "Engineering VPs"
highlights:
  - "Blocks OWASP API1 (Broken Object Level Authorization) with mandatory tenant-scoped guards"
  - "Enforces pinned JWT/OIDC algorithms, issuer, audience, and deny-by-default route scopes"
  - "Ships a framework-agnostic TypeScript principal and object-ownership policy starter"
tags:
  - brochure
  - software-engineering
  - api-design
  - security
  - authorization
---

# Zero-Trust API Authentication and BOLA Defense — Product Showcase

## Executive Pitch

AI coding assistants routinely generate endpoints that check *whether* a user is logged in while forgetting to check *whose* object is being accessed — creating catastrophic cross-tenant data leaks (OWASP API1:2023 BOLA). `concept-zero-trust-api-auth` bakes zero-trust principal resolution, explicit scope checks, and tenant-scoped object authorization directly into your service layer.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Multi-Tenant Isolation** | `findById(req.params.id)` leaks another customer's record on guessed IDs | Mandatory `tenantId` ownership guard + tenant-scoped repository queries |
| **New Route Safety** | Forgotten auth middleware leaves new endpoints wide open | Deny-by-default gateway requiring explicit scope declaration per operation |
| **Token Verification** | Loose JWT decoding vulnerable to cross-audience replay | Pinned asymmetric algorithms plus mandatory `iss`, `aud`, and `exp` checks |

## What Is Inside the Box

- **Normative Auth Datasheet (`datasheet.md`):** Polyglot authentication and BOLA-prevention rules for TypeScript, Python, and Go services.
- **Starter Guard Module (`files/auth-policy-guard.starter.ts`):** Pure zero-dependency scope and tenant-ownership policy evaluator.

## Adoption Impact

- **Eliminates Cross-Tenant Data Breaches:** Prevents ID-enumeration and privilege-escalation flaws before code reaches staging.
- **SOC2 & ISO-27001 Audit Clarity:** Centralizes authorization decisions in testable, pure policy functions.
