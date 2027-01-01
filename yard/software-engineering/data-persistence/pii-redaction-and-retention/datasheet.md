---
id: concept-pii-redaction-and-retention
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{src,db}/**"
summary: >-
  Privacy-by-design PII field classification, deterministic log/telemetry
  scrubbing, encryption boundaries, and GDPR TTL retention enforcement.
tags:
  - software-engineering
  - data-persistence
  - privacy
  - gdpr
  - pii
category: data-persistence
when_to_use:
  - "Services storing, processing, or logging customer names, emails, phone numbers, addresses, IP addresses, or billing records"
  - "Regulated GDPR, FADP/DSG, HIPAA, or SOC2 systems requiring auditable log redaction and right-to-erasure workflows"
when_not_to_use:
  - "Pure synthetic or system-metadata tools processing zero personal identifiers"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 2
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

# Privacy-by-Design PII Redaction and Deterministic Retention

When engineers debug production failures by logging full request payloads (`logger.info({ user, body })`), personal data (emails, phone numbers, street addresses, tokens, tax IDs) spills irreversibly into centralized log indexes and telemetry sinks. This Product Box enforces explicit PII classification, recursive structured-payload scrubbing (`files/pii-redactor.starter.ts`), and bounded TTL retention / erasure workflows. It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Prevents accidental GDPR/DSG data leaks into logs, error trackers, and analytics pipelines | Debugging customer-specific issues relies on pseudonymous entity UUIDs rather than raw emails |
| Explicit TTL retention and erasure contracts simplify subject-access and right-to-erasure requests | Domain schemas must separate operational audit keys from erasable PII attributes |
| Recursive field + pattern redaction catches nested PII keys automatically | Adds microsecond object-cloning overhead at log/telemetry emission boundaries |

## Structural Datasheet

```mermaid
flowchart LR
  Payload["Domain Object (Contains PII + Internal UUIDs)"] --> Redactor["Deterministic PII Scrubber (Key + Pattern Redaction)"]
  Redactor --> Logs["Structured Logs & Traces (Pseudonymous IDs Only)"]
  Payload --> Vault["Encrypted Primary Store + TTL Retention / Erasure Job"]
```

## Mandatory Agent Rules

1. **Never Log Raw Request Bodies or Domain Entities Unredacted:** Loggers MUST pass structured metadata through a deterministic PII redactor or explicit non-PII allowlist before emitting to `stdout`, `stderr`, traces, or error trackers.
2. **Correlate Logs With Opaque Pseudonymous IDs:** Systems MUST reference users and customers in logs, URLs, and analytics events exclusively via opaque internal UUIDs/ULIDs and MUST NOT place emails, phone numbers, or national IDs in URL query strings or metric labels.
3. **Declare Explicit Retention Horizons and Erasure Paths:** Every table or bucket storing personal data MUST document its retention TTL and support deterministic subject erasure or cryptographic anonymization without breaking referential integrity.
4. **Separate Credentials and High-Sensitivity PII From General Columns:** Schemas MUST NOT store plaintext passwords, payment card PANs, or unmasked secrets alongside general profile rows.

## DO and DON'T Examples

### DO: Scrub Structured Log Payloads and Log Only Opaque Entity IDs

```ts
logger.info("order.checkout.completed", redactSensitiveFields({
  orderId: order.id,
  customerId: customer.id,
  email: customer.email,
}));
```

### DON'T: Dump Raw Request Payloads or Put Emails Into URL Query Parameters

```ts
// Prohibited: leaks customer email and address directly into immutable log storage!
console.error("Checkout failed for payload:", request.body);
```
