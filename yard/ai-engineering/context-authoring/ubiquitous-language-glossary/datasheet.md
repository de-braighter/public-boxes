---
id: concept-ubiquitous-language-glossary
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "**/*"
summary: >-
  Domain-Driven Ubiquitous Language glossary pattern enforcing one canonical term
  per domain concept and blocking forbidden synonyms across Markdown and source code.
tags:
  - ai-engineering
  - context-authoring
  - ubiquitous-language
  - glossary
  - naming
category: context-authoring
when_to_use:
  - "Multi-human and AI-assisted workbenches preventing vocabulary drift across specs, schemas, and code"
  - "Downstream workbenches adopting SpecYard's glossary governance from a Central Yard"
when_not_to_use:
  - "Single-script throwaway prototypes with no shared domain model"
cost:
  complexity: 1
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

# Ubiquitous Language Domain Glossary and Synonym Blocking

This product box packages SpecYard's Domain-Driven Design (DDD) Ubiquitous Language discipline (`files/glossary.starter.yaml`) so every team consuming a Central Yard establishes one canonical term per domain concept and blocks LLM-invented synonym drift across specifications, filenames, and code identifiers. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Eliminates parallel aliases for the same entity across briefs, blueprints, APIs, and database models | Introducing a new core domain concept requires adding a 4-line entry to `yardmaster/glossary.yaml` |
| Delivered automatically inside MCP `get_repo_rules` so agents learn canonical vocabulary before writing code | Overly generic single-word forbidden synonyms can cause false positives unless scoped to compound domain aliases |
| Deterministic static scanning catches synonym drift in PR CI before merge | Legacy modules using deprecated aliases must be refactored when adding a term to `forbidden_synonyms` |

## Structural Datasheet

```mermaid
flowchart LR
  Glossary["yardmaster/glossary.yaml (Canonical Terms + forbidden_synonyms)"] --> McpBundle["MCP get_repo_rules (Pre-Code Agent Context)"]
  Glossary --> MdScan["Markdown Scanner (IDs, Paths, Tags & Headings)"]
  Glossary --> CodeScan["Source Scanner (Files, Types, Functions & Variables)"]
```

## Mandatory Agent Rules

1. **Maintain One Canonical Term Per Domain Concept:** Workbenches MUST declare every core domain entity in `yardmaster/glossary.yaml` in lowercase `kebab-case` (`term`, `definition`, `forbidden_synonyms`) and reuse those exact words across prose and code.
2. **Project Canonical Words Consistently Across Casing Surfaces:** Authors MUST render canonical glossary terms in `kebab-case` for IDs, directories, and filenames, `PascalCase` for types/classes, `camelCase` (`snake_case` in Python/Rust) for variables/functions, and `UPPER_SNAKE_CASE` for constants.
3. **Never Invent Parallel Aliases for Governed Terms:** Before naming a new specification, module, class, or variable, agents MUST inspect the active glossary returned by `get_repo_rules` and MUST NOT use any listed `forbidden_synonyms` entry.
4. **Use Compound Synonyms to Avoid False Positives:** Authors SHOULD express `forbidden_synonyms` as specific domain aliases (for example, `customer-basket` or `invoice-slip`) rather than everyday English prepositions or verbs.

## DO and DON'T Examples

### DO: Declare Canonical Terms With Explicit Forbidden Synonyms in `glossary.yaml`

```yaml
version: 1
terms:
  - term: order-invoice
    definition: "Immutable billing statement issued when a customer order is captured."
    forbidden_synonyms:
      - billing-slip
      - payment-ticket
```

### DON'T: Mix Competing Synonyms Across Specs and Code Identifiers

```ts
// Prohibited when "order-invoice" is canonical and "billing-slip" is forbidden:
export function generateBillingSlipPdf(billingSlipId: string): Uint8Array {
  return new Uint8Array();
}
```
