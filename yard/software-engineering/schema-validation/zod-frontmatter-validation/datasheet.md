---
id: concept-zod-frontmatter-validation
type: concept
status: active
version: "1.0.0"
scope: "src/core/{schema,catalog}/**"
summary: >-
  Parse-at-the-boundary validation for YAML manifests and Markdown frontmatter
  using strict Zod schemas with semantic descriptions and JSON Schema export.
tags:
  - validation
  - zod
  - yaml
  - markdown
  - typescript
category: schema-validation
when_to_use:
  - "Loading untrusted or human-edited YAML manifests and Markdown specifications"
  - "Enforcing price-tag and metamodel rules at compile time and MCP startup"
when_not_to_use:
  - "High-frequency binary stream parsing where schema reflection adds latency"
cost:
  complexity: 2
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages:
    - zod
    - yaml
  min_team_size: 1
  requires: []
  conflicts_with: []
---

# Zod Boundary Validation for Specs and Manifests

All YAML manifests (`specyard.yaml`) and governed Markdown documents (`briefs/`, `blueprints/`, `yardmaster/`, `yard/`) are parsed and validated once at the filesystem boundary into strongly typed TypeScript objects using `zod`, enforcing [AI-First Markdown Authoring Rules](../../../../yardmaster/markdown-authoring.md) and [Closed-World Yard Signage, Price-Tag, and Datasheet Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| TypeScript static types and JSON Schemas derive directly from runtime `zod` schemas | Slight startup overhead when validating hundreds of Markdown files |
| Actionable, path-annotated error messages for invalid frontmatter fields | Schema updates require synchronized edits in `src/core/schema/` |
| Eliminates defensive `undefined` checks throughout `src/core/` | Strict schemas reject unknown experimental fields unless explicitly allowed |

## Structural Datasheet

```mermaid
flowchart LR
  File["Markdown / YAML File"] --> Split["Frontmatter & Body Splitter"]
  Split --> Zod["Zod Metamodel Schema (.describe)"]
  Zod --> Typed["Typed Domain Entity"]
  Zod --> JsonSchema["JSON Schema Export"]
```

```text
src/core/schema/
  manifest.schema.ts    # Zod schema for specyard.yaml
  spec.schema.ts        # Discriminated union by `type` (brief, blueprint, rule, shop, architecture, concept)
```

## Mandatory Agent Rules

1. Every governed Markdown file MUST be parsed through a discriminated `zod` union keyed by frontmatter `type`.
2. Schema fields SHOULD carry `.describe(...)` annotations so AI metamodel introspection and JSON Schema exports stay self-documenting.
3. Internal domain functions MUST accept inferred `zod` types (`z.infer<typeof SpecFrontmatterSchema>`) rather than `unknown`, `any`, or raw strings.
4. Validation errors MUST report the relative file path, failing field path, and violated rule so humans and agents can fix specs in one pass.

## DO and DON'T Examples

### DO: Parse With a Discriminated Schema at Load Time

```ts
const parsed = SpecFrontmatterSchema.safeParse(frontmatterData);
if (!parsed.success) {
  throw new SpecValidationError(findings);
}
```

### DON'T: Cast Unvalidated YAML Data

```ts
// VIOLATION: unsafe type assertion bypasses runtime contract enforcement
const spec = yaml.parse(rawFrontmatter) as ArchitectureSpec;
```
