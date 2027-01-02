---
id: brochure-product-brochure-and-showroom
type: brochure
status: active
item_id: concept-product-brochure-and-showroom
tagline: "Executive-grade product storytelling and an offline HTML showroom with zero AI token bloat."
headline: "Present your engineering catalog like a flagship product suite while keeping MCP prompts pure."
summary: "Human product brochure for concept-product-brochure-and-showroom showcasing Dual-Audience brochures, pitch validation, and HTML showroom generation."
target_audience:
  - "CTOs & VPs of Engineering"
  - "Enterprise Architecture Boards"
  - "Developer Platform Leads"
highlights:
  - "Pairs every active Product Box with a persuasive brochure.md isolated from AI prompts"
  - "Renders live on GET /showroom (with CRM customer views) or exports offline HTML via specyard brochure"
  - "Enforces zero-placeholder completeness across brochures and the flagship executive pitch"
tags:
  - brochure
  - ai-engineering
  - showroom
  - pitch
---

# Dual-Audience Product Brochures and HTML Showroom — Product Showcase

## Executive Pitch

Technical RFC 2119 datasheets are perfect for AI coding agents — and impenetrable when pitching platform value to executives, product leaders, or newly onboarded teams. `concept-product-brochure-and-showroom` introduces a clean Dual-Audience architecture: every Product Box gains a human-facing `brochure.md` that fuses seamlessly with live `datasheet.md` cost scores and box assets into a glossy, offline-ready, print-to-PDF HTML showroom without adding a single token to `AGENTS.md` or MCP tool payloads.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Stakeholder Buy-In** | Leaders must decipher raw compiler rules to understand catalog value | Glossy executive pitch, Before/After tables, and ROI highlights in one HTML showroom |
| **Single Source of Truth** | Separate slide decks drift out of sync with real catalog versions and costs | `specyard brochure` pulls live SemVer coordinates, `1`–`5` cost bars, skills, and files automatically |
| **AI Prompt Hygiene** | Adding marketing copy to specs bloats LLM context windows | Strict file isolation keeps `AGENTS.md` and `get_datasheet` 100% marketing-free |

## What Is Inside the Box

- **Normative Governance Datasheet (`datasheet.md`):** Dual-audience isolation invariants and configurable `pitch-dir` / `showroom-output` parameters.
- **Starter Template (`files/brochure.template.md`):** Ready-to-customize four-section brochure skeleton (`Executive Pitch`, `Before and After`, `What Is Inside the Box`, `Adoption Impact`).

## Adoption Impact

- **Instant Executive & Academic Readiness:** Open one self-contained `.html` file in any browser or export a polished PDF catalog booklet via `Ctrl+P`.
- **100% Catalog Completeness:** Automated CI checks guarantee no new Product Box ships without a placeholder-free human portrait.
