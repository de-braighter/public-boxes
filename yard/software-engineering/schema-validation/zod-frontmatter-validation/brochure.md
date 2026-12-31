---
id: brochure-zod-frontmatter-validation
type: brochure
status: active
item_id: concept-zod-frontmatter-validation
tagline: "Strict Zod discriminated unions driving runtime validation, TypeScript types, and JSON Schemas."
headline: "Define every manifest and frontmatter contract once in Zod — derive types and schemas automatically."
summary: "Human product brochure for concept-zod-frontmatter-validation covering .strict() Zod schemas, YAML parsing boundaries, and IDE JSON Schema export."
target_audience:
  - "TypeScript Architects & Tech Leads"
  - "API & Schema Governance Engineers"
  - "Developer Experience Teams"
highlights:
  - "Single source of truth for runtime validation, static TypeScript types, and .specyard/schemas/*.json"
  - "Enforces .strict() unknown-key rejection so misspelled YAML fields fail immediately"
  - "Aggregates all field-path diagnostics in one pass instead of failing one key at a time"
tags:
  - brochure
  - software-engineering
  - zod
  - schema-validation
  - typescript
---

# Zod Frontmatter and Manifest Schema Validation — Product Showcase

## Executive Pitch

Maintaining separate TypeScript interfaces, handwritten JSON Schemas, and imperative `if (typeof x !== "string")` checks guarantees that one of the three will drift out of date. `concept-zod-frontmatter-validation` makes strict **Zod** schemas the single authoritative boundary for every YAML manifest, spec frontmatter block, CRM record, and MCP tool payload — deriving static types via `z.infer` and exporting editor JSON Schemas automatically.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Typo Detection** | Misspelled YAML keys (`requiers:` instead of `requires:`) are silently ignored | `.strict()` object schemas reject unknown keys with exact dotted field paths |
| **Type & Schema Sync** | Manual JSON Schemas lag behind TypeScript interfaces | `specyard compile` exports `.specyard/schemas/*.schema.json` directly from Zod definitions |
| **Error Experience** | Uncaught `TypeError: Cannot read properties of undefined` deep in business code | `safeParse` boundary collects every validation issue upfront in human-readable form |

## What Is Inside the Box

- **Normative Schema Datasheet (`datasheet.md`):** Authorized `zod` and `yaml` receipts, discriminated-union design rules, and `.describe()` documentation invariants.
- **Metamodel JSON Schema Export:** Feeds both IDE autocomplete and the MCP `get_metamodel` tool.

## Adoption Impact

- **Bulletproof Untrusted Input Boundaries:** Malformed manifests or frontmatter never cross into pure domain functions.
- **Zero Boilerplate Type Drift:** Every schema evolution updates runtime checks, TypeScript compiler errors, and JSON Schemas atomically.
