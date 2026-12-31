---
id: shop-api-design
type: shop
status: active
sector: software-engineering
scope: "{src,api,openapi}/**"
summary: >-
  Specialist shop for contract-first HTTP/REST APIs, RFC 9457 Problem Details,
  signed webhooks, pagination, and zero-trust object-level authorization.
when_to_visit: >-
  Before designing or exposing HTTP/REST endpoints, OpenAPI contracts, signed
  webhooks, error envelopes, authentication middleware, or authorization guards.
when_not_to_visit: >-
  For internal JSON-RPC MCP transports (`ai-engineering/mcp-servers`), database
  schema migrations (`data-persistence`), or low-level YAML parsers (`schema-validation`).
tags:
  - shop
  - software-engineering
  - api-design
  - openapi
  - authorization
---

# API Design and Authorization Specialist Shop (`software-engineering/api-design`)

Welcome to `software-engineering/api-design`. Every external or internal service boundary benefits from explicit machine-verifiable schemas, standardized error envelopes, and deny-by-default object-level authorization.

## Advisor Triage Questions

1. **Does the service expose HTTP/REST endpoints to frontends, mobile apps, or partner systems?** Adopt `concept-openapi-contract-first` for OpenAPI 3.1 contract-first schemas, RFC 9457 `application/problem+json` error responses, cursor pagination, and `Idempotency-Key` safety.
2. **Do endpoints serve authenticated users or multi-tenant resources?** Adopt `concept-zero-trust-api-auth` to enforce verified JWT/OIDC claims, explicit route scopes, and mandatory object-level ownership checks preventing BOLA vulnerabilities.
3. **Does the service receive inbound HTTP webhooks or emit signed outbound webhook deliveries?** Adopt `concept-webhook-signature-and-replay-defense` for raw-body `HMAC-SHA256` verification, constant-time digest comparison, 300-second timestamp replay windows, dual-secret rotation, and idempotent `event_id` deduplication.
4. **Do a Spring Boot backend and an Angular frontend share one repository?** Adopt `concept-contract-code-generation` to generate the Spring interfaces, the Angular types and the runtime checks from one `api/openapi.yaml`.
5. **Do people sign in to an Angular page with a Spring Boot backend?** Adopt `concept-oidc-browser-sign-in` for OpenID Connect without tokens in the browser and a test that tries every endpoint without a sign-in.
