---
id: concept-webhook-signature-and-replay-defense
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
  Cryptographic HTTP webhook verification and emission standard enforcing
  raw-body HMAC-SHA256 digests, constant-time comparison, 300s replay windows,
  dual-secret rotation, and idempotent event deduplication.
tags:
  - software-engineering
  - api-design
  - webhooks
  - security
  - idempotency
category: api-design
when_to_use:
  - "Services receiving inbound HTTP webhooks from GitHub Apps, payment gateways, cloud providers, or B2B partner systems"
  - "Platforms emitting signed outbound webhook notifications to customer-configured HTTPS endpoints"
when_not_to_use:
  - "Synchronous browser or mobile REST endpoints authenticated via OIDC/JWT bearer tokens (use concept-zero-trust-api-auth)"
  - "Internal stdio or Streamable HTTP MCP tool calls (use ai-engineering/mcp-servers)"
cost:
  complexity: 2
  setup_effort: 1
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

# Signed HTTP Webhook Verification, Dual-Secret Rotation, and Replay Defense

Inbound webhook endpoints are public HTTPS routes reachable without interactive user sessions. AI-generated webhook receivers routinely compute HMAC signatures over re-serialized `JSON.stringify(request.body)` payloads instead of raw request bytes, compare hex strings with `===`, omit timestamp freshness checks, and execute side effects twice when providers retry deliveries. This Product Box establishes deterministic cryptographic verification, bounded replay protection, zero-downtime secret rotation, and idempotent event deduplication (`files/webhook-signature-verifier.starter.ts`). It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Raw-body `HMAC-SHA256` binding over `<timestamp>.<raw_bytes>` blocks payload tampering and replay attacks | HTTP routing layer must preserve unparsed request bytes before JSON body middleware runs |
| Constant-time `timingSafeEqual` with dual-secret verification enables zero-downtime signing key rotation | Secret rotation runbooks must retain the retiring secret briefly until sender cutover finishes |
| Unique `event_id` deduplication makes at-least-once provider retries safe against duplicate mutations | Requires a bounded deduplication ledger or unique database constraint on processed event IDs |

## Structural Datasheet

```mermaid
flowchart LR
  Delivery["Inbound HTTPS Webhook (Raw Bytes)"] --> Skew["Timestamp Window Check (<= 300s)"]
  Skew --> Hmac["Constant-Time Dual-Secret HMAC-SHA256"]
  Hmac --> Dedup["Idempotent event_id Ledger Claim"]
  Dedup --> Ack["Fast 2xx Ack & Domain Processing"]
```

## Mandatory Agent Rules

1. **Verify Signatures Over Raw Request Bytes Before Parsing:** Receivers MUST compute `HMAC-SHA256` over the exact unparsed wire bytes paired with the delivery timestamp (`<timestamp>.<raw_body>`) and MUST NOT recompute digests from `JSON.stringify(parsedBody)`.
2. **Enforce Constant-Time Digest Comparison:** Verifiers MUST decode hex or base64 signature digests into fixed-length byte buffers, verify identical byte lengths first, and compare exclusively with a constant-time primitive (`crypto.timingSafeEqual` in Node.js, `hmac.compare_digest` in Python, `hmac.Equal` in Go).
3. **Reject Stale or Future-Skewed Timestamps:** Receivers MUST require an explicit Unix epoch timestamp header and reject deliveries outside a bounded replay tolerance window (default `<= 300` seconds) before touching database state.
4. **Accept Dual Signing Secrets During Rotation:** Verifiers MUST accept an ordered list of active signing secrets (primary plus retiring rotation secret) so webhook secrets can rotate without dropping in-flight deliveries.
5. **Deduplicate At-Least-Once Deliveries by Event ID:** Handlers MUST record each verified provider `event_id` in an atomic uniqueness constraint or operational store before applying mutations, returning `200 OK` without re-running side effects on duplicate retries.

## DO and DON'T Examples

### DO: Verify Timestamped Raw Wire Bytes With Constant-Time Dual-Secret HMAC

```ts
import { verifyWebhookSignature } from "./webhook-signature-verifier.starter.ts";

verifyWebhookSignature({
  rawBody: rawRequestBytes,
  signatureHeader: requestHeaders["x-webhook-signature"] ?? "",
  timestampHeader: requestHeaders["x-webhook-timestamp"] ?? "",
  activeSecrets: [primaryWebhookSecret, retiringWebhookSecret].filter(Boolean),
});
const claimedFirstTime = await webhookLedger.tryClaimEventId(deliveryEventId);
if (!claimedFirstTime) return { statusCode: 200, duplicate: true };
```

### DON'T: Re-Serialize Parsed JSON or Compare Signatures With Standard String Equality

```ts
// Broken: key whitespace differences break valid signatures, === leaks timing, and replays succeed forever!
const recomputed = createHmac("sha256", secret).update(JSON.stringify(parsedBody)).digest("hex");
if (requestHeaders["x-webhook-signature"] !== recomputed) throw new Error("Invalid signature");
await applyOrderFulfillment(parsedBody);
```
