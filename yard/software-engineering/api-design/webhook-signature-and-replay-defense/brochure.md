---
id: brochure-webhook-signature-and-replay-defense
type: brochure
status: active
item_id: concept-webhook-signature-and-replay-defense
tagline: "Cryptographic raw-body HMAC verification, 300s replay windows, and duplicate-proof webhook handling."
headline: "Stop forged webhook calls, replay exploits, and double-charged provider retries by design."
summary: "Human product brochure for concept-webhook-signature-and-replay-defense covering raw-body HMAC-SHA256 verification, dual-secret rotation, replay defense, and idempotent event handling."
target_audience:
  - "API & Integration Architects"
  - "SaaS Backend Tech Leads"
  - "Application Security Engineers"
highlights:
  - "Binds raw HTTP wire bytes and delivery timestamps with constant-time HMAC-SHA256 verification"
  - "Supports zero-downtime dual-secret key rotation and strict 300-second replay window enforcement"
  - "Ships a zero-dependency TypeScript verifier and outbound signature header builder"
tags:
  - brochure
  - software-engineering
  - api-design
  - webhooks
  - security
---

# Signed HTTP Webhook Verification and Replay Defense — Product Showcase

## Executive Pitch

Every modern SaaS platform integrates external ecosystems — GitHub Apps, payment gateways, CRM pipelines, and cloud infrastructure — over asynchronous HTTP webhooks. Left to ad-hoc implementation, AI-generated webhook handlers frequently verify re-serialized JSON instead of raw wire bytes, skip timestamp replay checks, and trigger duplicate business actions when senders retry. `concept-webhook-signature-and-replay-defense` standardizes cryptographic origin proof, replay immunity, and zero-downtime key rotation across every integration boundary.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Payload Integrity** | Fragile `JSON.stringify(body)` hashing breaks on whitespace and key ordering | Deterministic `HMAC-SHA256` computed directly over `<timestamp>.<raw_bytes>` |
| **Replay & Timing Safety** | `===` string checks and timeless signatures allow captured requests to replay | `crypto.timingSafeEqual` byte comparison paired with a 300-second clock-skew window |
| **Retries & Key Rotation** | Secret rotation drops live traffic; provider retries execute mutations twice | Dual-secret rotation support plus atomic `event_id` deduplication |

## What Is Inside the Box

- **Normative Webhook Datasheet (`datasheet.md`):** Five polyglot engineering rules governing raw-body HMAC-SHA256 verification, constant-time comparison, timestamp replay windows, dual-secret rotation, and idempotent event deduplication.
- **Starter Verifier & Signer (`files/webhook-signature-verifier.starter.ts`):** Pure zero-dependency Node.js `node:crypto` module verifying inbound webhook envelopes and signing outbound webhook deliveries.

## Adoption Impact

- **Zero Forged or Replayed Triggers:** Public webhook endpoints fail closed (`401`) before unauthenticated payloads reach application parsers or databases.
- **Seamless Secret Rotation & Retry Resilience:** Security teams can rotate compromised or scheduled webhook secrets without maintenance windows or duplicate side effects.
