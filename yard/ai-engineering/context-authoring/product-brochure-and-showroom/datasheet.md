---
id: concept-product-brochure-and-showroom
type: concept
status: active
version: "1.2.1"
releases:
  - version: "1.2.1"
    from_version: "1.2.0"
    policy: optional
    tier: no-op
  - version: "1.2.0"
    from_version: "1.1.0"
    policy: optional
    tier: no-op
  - version: "1.1.0"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{yard,docs}/**"
summary: >-
  Dual-audience Product Box brochure standard (brochure.md), flagship executive
  pitch contract, zero-placeholder CI checks, and static or dynamic HTTP showroom rendering.
tags:
  - ai-engineering
  - context-authoring
  - brochure
  - showroom
  - pitch
category: context-authoring
parameters:
  pitch-dir:
    type: string
    default: "docs/pitch"
    description: "Repository-relative directory housing the flagship specyard-pitch.md document."
  showroom-output:
    type: string
    default: "docs/showroom/specyard-showroom.html"
    description: "Default output path for the compiled self-contained HTML showroom catalog."
when_to_use:
  - "Workbenches publishing a Central or Local Yard catalog consumed by human engineering leaders, architects, or customers"
  - "Platform teams requiring an interactive and print-to-PDF glossy product catalog alongside token-pure AI datasheets"
when_not_to_use:
  - "Downstream consumer repositories that do not publish local Yard Product Boxes or platform pitch documentation"
cost:
  complexity: 2
  setup_effort: 2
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
  allowed_packages:
    - "@portloom/client-core"
    - "@portloom/node-backend"
    - "@portloom/react"
    - "@types/react"
    - "@types/react-dom"
    - esbuild
    - react
    - react-dom
  min_team_size: 1
  requires:
    - concept-ai-first-markdown
  conflicts_with: []
---

# Dual-Audience Product Box Brochures and Interactive HTML Showroom

This Product Box governs human-facing product presentation across a SpecYard catalog (`yard/<sector>/<shop>/<item>/brochure.md` and `<pitch-dir>/specyard-pitch.md`) plus compilation or dynamic HTTP rendering into an interactive and print-ready HTML showroom (`specyard brochure` and `GET /showroom`), while preserving zero-bloat AI context windows in `AGENTS.md` and MCP `get_datasheet`. It bundles a copy-ready starter template (`files/brochure.template.md`) and complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Gives CTOs, architects, and teams a persuasive product showcase without adding a single marketing token to AI prompts | Every active standalone Product Box requires authoring a curated `brochure.md` alongside `datasheet.md` |
| Live price tags, `1`–`5` cost scores, `requires` links, and box assets (`files/`, `skills/`) derive automatically from `datasheet.md` | Brochure narratives must be updated when a Major release changes a Product Box's core value proposition |
| Self-contained single-file HTML showroom works offline and prints cleanly to PDF with zero external CDN dependencies | Rich custom illustrations must be text/SVG/CSS-native to keep the showroom single-file and self-contained |

## Structural Datasheet

```mermaid
flowchart LR
  Box["Product Box: yard/{sector}/{shop}/{item}/"] --> DS["datasheet.md (AI-First -> AGENTS.md & MCP)"]
  Box --> BR["brochure.md (Human-First -> Value, Before/After & ROI)"]
  Pitch["docs/pitch/specyard-pitch.md (Executive Platform Pitch)"] --> CLI["specyard brochure CLI"]
  DS -- "Price Tag + Box Assets" --> CLI
  BR --> CLI
  CLI --> HTML["docs/showroom/specyard-showroom.html (Interactive + Print-to-PDF)"]
```

## Mandatory Agent Rules

1. **Preserve Strict Dual-Audience Isolation:** Authors MUST NOT copy marketing storytelling into `datasheet.md`, `AGENTS.md`, or MCP tool responses, and MUST keep all human persuasion and ROI narratives in `brochure.md` and `<pitch-dir>/specyard-pitch.md`.
2. **Pair Every Active Standalone Product Box With `brochure.md`:** Every `status: active` standalone `architecture` or `concept` Product Box in `yard/<sector>/<shop>/<item>/` MUST include `brochure.md` declaring `type: brochure` and `item_id` matching its sibling `datasheet.md`.
3. **Include All Four Ordered Brochure H2 Sections:** Every `brochure.md` MUST contain `## Executive Pitch`, `## Before and After`, `## What Is Inside the Box`, and `## Adoption Impact` in exact order.
4. **Maintain a Placeholder-Free Flagship Pitch:** Repositories MUST maintain `<pitch-dir>/specyard-pitch.md` with all five executive pitch sections (`## The Hidden Tax of AI Code Monkeys`, `## The SpecYard Paradigm: A Governed Engineering Yard`, `## Six Architecture Pillars That Scale AI Delivery`, `## Quantified Engineering ROI`, `## Three-Step Enterprise Rollout`), and MUST NOT commit `TBD`, `TODO`, `FIXME`, or `Lorem ipsum` placeholders.
5. **Escape All Dynamic HTML and Harden Live HTTP Showroom Responses:** Renderers generating static or dynamic HTML showrooms MUST HTML-escape all frontmatter and Markdown text, MUST NOT load external scripts, stylesheets, or tracking pixels, and when served over HTTP (`GET /` or `GET /showroom`, or `specyard brochure --serve`) MUST emit `ETag` (`304 Not Modified`) and strict `Content-Security-Policy` headers.

## DO and DON'T Examples

### DO: Dedicated `brochure.md` Linked via `item_id` With Concrete Before/After Value

```yaml
---
id: brochure-strict-modular-typescript
type: brochure
status: active
item_id: concept-strict-modular-typescript
tagline: "Predictable, small-module TypeScript that AI agents refactor cleanly on the first pass."
headline: "Eliminate implicit any bugs and 1,000-line monoliths with strict modular boundaries."
summary: "Human product brochure for concept-strict-modular-typescript."
target_audience:
  - "TypeScript Tech Leads"
  - "Staff & Principal Engineers"
highlights:
  - "Enforces <= 250-line modules so every file fits cleanly in agent focus"
  - "Activates strict compiler flags and explicit public return types"
  - "Separates pure domain logic from I/O side effects"
tags: [brochure, typescript]
---
```

### DON'T: Leave `TBD` Placeholders or Duplicate Cost Scores in `brochure.md`

```yaml
---
id: brochure-bad-example
type: brochure
status: active
item_id: wrong-id
tagline: "TBD"
cost_score: 99
---
```
