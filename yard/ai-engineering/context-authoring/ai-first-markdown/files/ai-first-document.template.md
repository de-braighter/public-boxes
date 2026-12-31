---
description: "Starter template for an AI-first Markdown technical document."
---

# Component Overview and Operational Rules

State the single responsibility of this document in one or two direct sentences so humans and AI agents can confirm scope immediately.

## Architecture Flow

```mermaid
flowchart LR
  Caller["Inbound Transport (CLI / HTTP / MCP)"] --> Core["Pure Domain Module"]
  Core --> Result["Deterministic Typed Result"]
```

## Normative Rules

| Rule | Requirement | Verification |
| :--- | :--- | :--- |
| **Input Boundary** | Inbound payloads MUST be validated against an explicit schema before domain execution | Automated unit tests |
| **Error Semantics** | Failures MUST return structured diagnostics without leaking credentials or stack internals | Negative test cases |

## Usage Example

```ts
export function evaluateOrderTotal(unitPricesCents: readonly number[]): number {
  return unitPricesCents.reduce((runningSum, priceCents) => runningSum + priceCents, 0);
}
```
