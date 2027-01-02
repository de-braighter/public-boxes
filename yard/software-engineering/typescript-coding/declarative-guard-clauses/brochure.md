---
id: brochure-declarative-guard-clauses
type: brochure
status: active
item_id: concept-declarative-guard-clauses
tagline: "Lazy, type-narrowing throwWhen and throwUnless guards from @de-braighter/sdk."
headline: "Cut guard-clause clutter in half while keeping strict TypeScript narrowing and zero happy-path allocations."
summary: "Human product brochure for concept-declarative-guard-clauses authorizing @de-braighter/sdk and standardizing throwWhen and throwUnless across TypeScript repositories."
target_audience:
  - "TypeScript Tech Leads & Staff Engineers"
  - "Platform & SDK Maintainers"
  - "AI-Assisted Product Engineering Teams"
highlights:
  - "Authorizes @de-braighter/sdk on SpecYard repository receipts with zero transitive runtime dependencies"
  - "Pairs throwWhen boolean failure guards with throwUnless (asserts condition) for full TypeScript type narrowing"
  - "Eliminates happy-path Error stack-trace allocations via lazy () => Error suppliers"
tags:
  - brochure
  - software-engineering
  - typescript-coding
  - sdk
  - readability
---

# Declarative TypeScript Guard Clauses (`@de-braighter/sdk`) — Product Showcase

## Executive Pitch

Look inside almost any TypeScript API handler, parser, or security guard and half the file consists of repetitive `if (...) { throw new ... }` blocks. `concept-declarative-guard-clauses` introduces and authorizes `@de-braighter/sdk` — our zero-dependency TypeScript Common SDK — starting with `throwWhen` and `throwUnless`. Teams write flat, self-documenting one-line preconditions that narrow TypeScript types cleanly and allocate zero error objects on the happy path.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Precondition Readability** | 5-line `if (...) { throw new ... }` blocks obscure domain logic | Flat one-line `throwWhen` / `throwUnless` guards keep happy paths scannable |
| **TypeScript Narrowing** | Custom helpers lose `strictNullChecks` narrowing and invite `!` casts | `throwUnless(val, ...): asserts val` narrows `T \| undefined` to `T` natively |
| **Runtime Overhead** | Naive helpers instantiate `new Error(...)` stack traces on every call | Lazy `() => new CustomError(...)` factories execute only on failure |

## What Is Inside the Box

- **Package Authorization (`@de-braighter/sdk`):** Unlocks `@de-braighter/sdk` in `package.json` `dependencies` for repositories adopting `concept-declarative-guard-clauses`.
- **Hybrid Adoption Kit (`adoption/` via `get_adoption_kit`):** Zero-dependency `--dry-run` candidate scanner (`adoption/scan-if-throw-candidates.mjs`) classifying existing `if (...) throw` blocks into `throwUnless` narrowing guards vs. lazy `throwWhen` predicates, paired with a 5-step playbook (`adoption/adopt-declarative-guards.md`).
- **Normative Guard Datasheet (`datasheet.md`):** Rules governing `throwWhen` vs. `throwUnless`, lazy `ErrorSupplier` factories, and structured `Error` subclasses.
- **Reference Implementation (`files/throw-guards.reference.ts`):** Standalone zero-dependency TypeScript source matching `@de-braighter/sdk`.

## Adoption Impact

- **Higher Signal-to-Noise Ratio for Humans & AI Agents:** Keeps modules comfortably inside the 250-line architectural fitness budget.
- **Consistent Shared SDK Foundation:** Establishes the governed `@de-braighter/sdk` delivery channel for future cross-repository TypeScript primitives.
