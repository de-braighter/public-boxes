---
id: brochure-ubiquitous-language-glossary
type: brochure
status: active
item_id: concept-ubiquitous-language-glossary
tagline: "One canonical domain vocabulary enforced automatically across specs and source identifiers."
headline: "Stop AI sessions from inventing five competing names for the same domain concept."
summary: "Human product brochure for concept-ubiquitous-language-glossary covering canonical glossary.yaml definitions and forbidden-synonym blocking."
target_audience:
  - "Domain-Driven Design Architects"
  - "Staff Engineers & Tech Leads"
  - "Multi-Team Product Organizations"
highlights:
  - "Defines canonical domain terms and explicit forbidden_synonyms in glossary.yaml"
  - "Scans Markdown headings, spec IDs, file paths, and code identifiers automatically in CI"
  - "Delivers the active domain glossary directly to coding agents via MCP get_repo_rules"
tags:
  - brochure
  - ai-engineering
  - ubiquitous-language
  - glossary
---

# Ubiquitous Language Glossary and Synonym Enforcement — Product Showcase

## Executive Pitch

Across dozens of parallel AI coding sessions, one agent calls an entity a `shopping-basket`, the next invents `adoption-manifest`, and a third writes `receipt` — fracturing domain models and confusing both humans and search tools. `concept-ubiquitous-language-glossary` turns Domain-Driven Design's Ubiquitous Language into an executable CI gate backed by `glossary.yaml`.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Domain Naming** | Parallel AI sessions invent drifting aliases across modules and docs | Single canonical term per concept; `forbidden_synonyms` fail CI immediately |
| **Agent Onboarding** | Agents guess terminology from legacy variable names | MCP `get_repo_rules` feeds the canonical glossary before any code is written |
| **Glossary Integrity** | Duplicate definitions and contradictory wiki glossaries | Zod coherence checks prevent duplicate terms or self-colliding synonym lists |

## What Is Inside the Box

- **Normative Glossary Datasheet (`datasheet.md`):** Rules for canonical `kebab-case` domain terms, concise definitions, and synonym blocklists.
- **Starter Asset (`files/glossary.starter.yaml`):** Drop-in YAML glossary template ready for `yardmaster/glossary.yaml` with tunable `glossary-path`.

## Adoption Impact

- **Crystal-Clear Codebases:** Every specification heading, TypeScript interface, and CLI command speaks the exact same domain language.
- **Faster Cross-Team Reviews:** Eliminates bikeshedding and translation overhead during architecture and pull-request reviews.
