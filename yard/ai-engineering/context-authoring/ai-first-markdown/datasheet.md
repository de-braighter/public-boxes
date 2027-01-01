---
id: concept-ai-first-markdown
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "**/*.md"
summary: >-
  Token-efficient AI-first Markdown standard enforcing YAML frontmatter, RFC 2119
  controlled English, <=300-line caps, TOC thresholds, and Mermaid-first diagrams.
tags:
  - ai-engineering
  - context-authoring
  - markdown
  - mermaid
  - frontmatter
category: context-authoring
when_to_use:
  - "All specifications, architecture guides, ADRs, and repository READMEs read by AI agents and engineers"
  - "Downstream workbenches adopting SpecYard's Markdown discipline from a Central Yard"
when_not_to_use:
  - "Third-party vendor changelogs or auto-generated API dumps excluded from repository governance"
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

# AI-First Markdown Authoring and Structural Diagram Discipline

This product box packages SpecYard's AI-first Markdown authoring standard as a portable, polyglot asset (`files/ai-first-document.template.md`) so any repository consuming a Central Yard inherits machine-triageable frontmatter, bounded file sizes, deterministic heading hierarchies, and text-native Mermaid diagrams. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Line-1 YAML frontmatter lets agents triage relevance before reading full document bodies | Every governed Markdown file requires at least a minimal frontmatter block (`description`) |
| Hard `<= 300`-line ceiling and `> 120`-line TOC rule prevent context-window bloat and lost-in-the-middle errors | Large monolithic specs must be decomposed into focused, single-topic documents |
| Mermaid-first diagrams diff cleanly in Git and consume ~10x fewer tokens than raster PNGs | Mermaid node labels containing special characters must be quoted (`id["Label (Detail)"]`) |

## Structural Datasheet

```mermaid
flowchart LR
  Frontmatter["Line 1 YAML Frontmatter (Triage Metadata)"] --> Title["Single H1 Title + Summary"]
  Title --> Toc["Table of Contents (Required > 120 Lines or > 4 H2 Sections)"]
  Toc --> Body["RFC 2119 Tables, Typed Fences & Quoted Mermaid Diagrams (<= 300 Lines)"]
```

## Mandatory Agent Rules

1. **Start Every Markdown File With YAML Frontmatter on Line 1:** Zone documents MUST declare full metamodel metadata (`id`, `type`, `status`, `summary`); repository docs (`README.md`, `CONTRIBUTING.md`) MUST declare at least `description`.
2. **Write Controlled English With RFC 2119 Keywords:** Authors MUST use capitalized `MUST`, `MUST NOT`, `SHOULD`, `SHOULD NOT`, and `MAY` in active voice (`<= 25` words per sentence where practical) and SHOULD prefer Markdown tables over dense prose paragraphs.
3. **Respect Hard Length and Navigation Thresholds:** Every Markdown file MUST stay `<= 300` lines and MUST include a `## Table of Contents` linking to exact GitHub heading slugs whenever a file exceeds `120` lines or `4` non-TOC `##` sections.
4. **Enforce Sequential Headings, Typed Code Fences, and No Raw HTML:** Files MUST declare exactly one `#` title, MUST NOT skip heading levels (`# -> ## -> ###`), MUST tag every fenced code block with a language (`ts`, `yaml`, `bash`, `mermaid`), and MUST NOT embed raw HTML tags.
5. **Prefer Quoted Mermaid Diagrams Over Raster Images:** Authors SHOULD express architectures, state machines, and flows in `mermaid` blocks with quoted labels (`Node["Label (Info)"]`) rather than binary screenshots.

## DO and DON'T Examples

### DO: Frontmatter on Line 1, Typed Code Fences, and Quoted Mermaid Labels

````markdown
---
description: "Order validation boundary and state transitions."
---

# Order Validation Guide

```mermaid
flowchart LR
  Input["Order Payload (JSON)"] --> Validator["Zod Schema Check"]
```
````

### DON'T: Omit Frontmatter, Skip Heading Levels, or Embed Raw HTML

````markdown
# Order Guide
### Unnumbered Skipped Heading
<div align="center"><img src="diagram.png" /></div>
````
