---
id: brochure-domain-brain-authority
type: brochure
status: active
item_id: concept-domain-brain-authority
tagline: "Cited Domain Brain contract, read-only domain-explainer rubric, and Brain gap detection."
headline: "Stop AI agents from guessing business rules and upstream interfaces from microservice names."
summary: >-
  Human product brochure for concept-domain-brain-authority showcasing cited
  domain lookups, read-only BA ownership boundaries, and gap reporting.
target_audience:
  - "Product Owners & Business Analysts"
  - "Domain-Driven Design Architects"
  - "Cross-Functional BizDevOps Teams"
highlights:
  - "Establishes a canonical Domain Brain layout (context/overview.md, glossary.md, domains/*/dependencies.md) for single-repo and poly-repo workbenches"
  - "Enforces mandatory source citations before any agent asserts a domain fact or system interface"
  - "Ships a strictly read-only domain-explainer subagent rubric that flags missing business rules instead of hallucinating answers"
  - "Includes search-domain-brain.mjs and check-domain-brain.mjs for zero-dependency lookup and CI validation"
tags:
  - brochure
  - ai-engineering
  - sdlc
  - domain-authority
  - ubiquitous-language
---

# Cited Domain Brain Authority — Product Showcase

## Executive Pitch

In enterprise landscapes with dozens of upstream feeds, events, and legacy acronyms, an AI coding agent's most dangerous habit is **plausible guessing**: inferring what an interface feeds from a service's name and baking wrong business assumptions deep into domain code. `concept-domain-brain-authority` binds your workbench to an authoritative, BA-curated **Domain Brain** — requiring explicit citations for every domain claim and surfacing undocumented business gaps cleanly before bad assumptions reach production.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Interface Assumptions** | Agents guess upstream/downstream feeds from service or topic names | Every interface claim cites `domains/<domain>/dependencies.md` |
| **Missing Requirements** | Agents silently invent plausible business rules to unblock coding | `domain-explainer` flags an explicit **Brain Gap** for the Product Owner / BA |
| **Role Boundaries** | Coding sessions accidentally rewrite business glossaries to match buggy code | Domain Brain stays strictly read-only during engineering tasks; discrepancies are reported |
| **Onboarding Speed** | New engineers and sessions re-discover domain topology by trial and error | `search-domain-brain.mjs` indexes `overview.md`, `glossary.md`, and `dependencies.md` instantly |

## What Is Inside the Box

- **Normative Datasheet (`datasheet.md`):** Four enforceable rules covering mandatory Brain consultation, zero name-based inference, read-only ownership respect, and Brain gap escalation.
- **Read-Only Subagent Rubric (`agents/domain-explainer.md`):** Grounded Q&A rubric returning cited domain facts plus actionable Brain gap recommendations for Business Analysts.
- **Brain Lookup Skill (`skills/domain-explainer/`):** Cross-agent skill with zero-dependency `search-domain-brain.mjs` locating matching headings and passages across `docs/brain/` or `specs/*-brain/`.
- **Structure Check Script (`checks/check-domain-brain.mjs`):** Deterministic check script verifying `context/overview.md` and `glossary.md` presence and YAML frontmatter whenever a Domain Brain directory is configured.

## Adoption Impact

- **True BizDevOps Collaboration:** Product Owners and Business Analysts own a clear, respected home for domain truth that directly steers every AI coding session.
- **Composes With Verifier Wave:** `verifier-architecture` automatically cross-checks PR diffs against the Domain Brain when both boxes are active in a workbench.
