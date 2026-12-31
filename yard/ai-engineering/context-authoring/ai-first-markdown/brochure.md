---
id: brochure-ai-first-markdown
type: brochure
status: active
item_id: concept-ai-first-markdown
tagline: "High-signal, token-efficient Markdown specifications engineered for fast LLM comprehension."
headline: "Cut specification token waste and eliminate lost-in-the-middle errors with AST-verified Markdown."
summary: "Human product brochure for concept-ai-first-markdown covering YAML triage frontmatter, <=300-line ceilings, and Mermaid-first diagrams."
target_audience:
  - "Principal Architects & Tech Leads"
  - "AI Engineering Teams"
  - "Technical Writers"
highlights:
  - "Line-1 YAML frontmatter lets agents triage relevance without loading entire files"
  - "Enforces <= 300-line caps, exact TOC anchor matching, and typed code fences"
  - "Replaces opaque binary screenshots with Git-diffable, low-token Mermaid diagrams"
tags:
  - brochure
  - ai-engineering
  - markdown
  - context-authoring
---

# AI-First Markdown Authoring and Diagram Discipline — Product Showcase

## Executive Pitch

Unstructured 1,500-line Markdown documents full of raw HTML, broken links, and binary PNG screenshots poison AI agent context windows and waste thousands of tokens on every turn. `concept-ai-first-markdown` establishes a crisp, polyglot authoring standard — backed by CommonMark/GFM AST inspection — so every specification, ADR, and runbook is effortlessly navigable by both humans and LLMs.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Context Triage** | Agents read entire monolithic files to guess whether they apply | Line-1 YAML frontmatter exposes purpose and scope immediately |
| **Document Length** | Sprawling specs cause LLM attention decay in middle paragraphs | Hard `<= 300`-line limit and automatic `## Table of Contents` above `120` lines |
| **Architecture Visuals** | Stale raster PNGs that Git cannot diff and text models misread | Quoted `mermaid` diagrams consuming ~10x fewer tokens with clean Git diffs |

## What Is Inside the Box

- **Normative Authoring Datasheet (`datasheet.md`):** RFC 2119 controlled-English, heading-progression, table-first, and Mermaid rules.
- **Copy-Ready Starter Template (`files/ai-first-document.template.md`):** Pre-structured Markdown skeleton passing all Yardmaster AST checks out of the box.

## Adoption Impact

- **Dramatic Token Savings:** Compact tables, bounded file sizes, and text-native diagrams shrink prompt overhead across every engineering task.
- **Zero Broken Links or Stale TOCs:** Automated AST verification catches dead relative links and mismatched heading anchors before merge.
