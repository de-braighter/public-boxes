---
id: brochure-readable-code-and-naming
type: brochure
status: active
item_id: concept-readable-code-and-naming
tagline: "Code is read ten times more often than it is written — enforce human-grade clarity automatically."
headline: "Ban cryptic abbreviations, deep nesting, and bloated parameter lists across AI-written code."
summary: "Human product brochure for concept-readable-code-and-naming covering part-of-speech naming, cognitive-load caps, and static readability scanning."
target_audience:
  - "Engineering Directors & Tech Leads"
  - "Code Review Maintainers"
  - "Polyglot Development Teams"
highlights:
  - "Enforces verb-first functions, boolean prefixes (is/has/can), and zero cryptic shorthands"
  - "Caps positional parameters at <= 3 and control-flow nesting depth at <= 3"
  - "Tunable via Custom Shop parameters (max-parameters, max-nesting-depth) without code forks"
tags:
  - brochure
  - software-engineering
  - readability
  - naming
---

# Universal Code Readability and Naming Discipline — Product Showcase

## Executive Pitch

Left unchecked, LLMs mirror the worst habits of legacy repositories: single-letter variables (`x`, `p`, `cb`), cryptic abbreviations (`cfg`, `mgr`, `res`), five-level nested `if/for` pyramids, and seven-argument functions. Because engineers spend far more time *reading* and *auditing* AI-generated diffs than typing code, `concept-readable-code-and-naming` turns cognitive-load limits and part-of-speech naming into an automated static CI gate.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Identifier Clarity** | Cryptic `ctx`, `val`, `obj`, `Helper`, `Manager`, and `parseHTML` noise | Full domain nouns, Command-Query verbs, and normal `CamelCase` acronyms (`parseHtml`) |
| **Control-Flow Complexity** | Deeply nested conditionals that hide edge-case bugs | Guard-clause flattening enforced at `<= 3` maximum nesting depth |
| **Function Signatures** | Fragile 6-parameter positional calls (`fn(a, true, false, null, 3)`) | Max `3` positional parameters; self-documenting `options` objects above `3` |

## What Is Inside the Box

- **Normative Readability Datasheet (`datasheet.md`):** Language-agnostic naming laws and tunable `max-parameters` / `max-nesting-depth` slots.
- **Starter Checklist & Refactor Reference (`files/readability-review.starter.ts`):** Concrete idiomatic patterns for flattening control flow and naming domain entities.

## Adoption Impact

- **Faster, Calmer Pull-Request Reviews:** Reviewers evaluate business logic immediately instead of decoding cryptic variable names.
- **Better Multi-Session AI Accuracy:** Expressive identifiers give subsequent AI sessions crystal-clear semantic cues.
