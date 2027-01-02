---
id: concept-declarative-guard-clauses
type: concept
status: active
version: "1.1.1"
releases:
  - version: "1.1.1"
    from_version: "1.1.0"
    policy: optional
    tier: no-op
  - version: "1.1.0"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "src/**/*.ts"
summary: >-
  Declarative TypeScript guard-clause standard authorizing @de-braighter/sdk
  (throwWhen and throwUnless) to eliminate repetitive if-throw boilerplate
  while preserving lazy error construction and asserts condition narrowing.
tags:
  - software-engineering
  - typescript-coding
  - guards
  - readability
  - sdk
category: typescript-coding
adoption:
  tier: hybrid
  script: adoption/scan-if-throw-candidates.mjs
  guide: adoption/adopt-declarative-guards.md
when_to_use:
  - "TypeScript services, CLIs, and domain cores enforcing boundary preconditions and domain invariants with structured Error subclasses"
  - "Modules replacing repetitive multi-line if (condition) { throw new CustomError(...); } blocks with flat, intention-revealing one-line guards"
when_not_to_use:
  - "Expected recoverable control-flow branches (such as optional cache misses) where returning undefined or a discriminated Result union is clearer than throwing"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages:
    - "@de-braighter/sdk"
  min_team_size: 1
  requires:
    - concept-strict-modular-typescript
    - concept-readable-code-and-naming
  conflicts_with: []
---

# Declarative TypeScript Guard Clauses With `@de-braighter/sdk` (`throwWhen` and `throwUnless`)

Domain validators, authorization guards, and protocol parsers routinely repeat 4-to-6-line `if (condition) { throw new DomainError(...); }` blocks that inflate file length, increase visual nesting, and bury the happy-path logic. This Product Box authorizes `@de-braighter/sdk` (`throwWhen` and `throwUnless`, reference implementation in `files/throw-guards.reference.ts`) so TypeScript repositories express preconditions declaratively in a single intention-revealing statement without sacrificing lazy error allocation or strict TypeScript control-flow narrowing. It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Collapses repetitive `if (...) { throw new ... }` blocks into flat one-line preconditions | Introduces a lightweight internal `@de-braighter/sdk` dependency from GitHub Packages |
| Lazy `() => new CustomError(...)` factories avoid string formatting and stack-trace allocation on the happy path | Developers must choose `throwUnless` (rather than negated `throwWhen`) whenever TypeScript type narrowing is needed |
| `throwUnless(value, ...): asserts value` integrates natively with TypeScript `strictNullChecks` and `noUncheckedIndexedAccess` | Must be reserved for genuine invariant/boundary errors rather than routine branching |

## Structural Datasheet

```mermaid
flowchart LR
  Input["Boundary or Domain Input"] --> Unless["throwUnless(value, () => new MissingError()) — Narrows T | undefined -> T"]
  Unless --> When["throwWhen(delta > limit, () => new LimitError()) — Boolean Failure Guard"]
  When --> Core["Flat Happy-Path Domain Execution"]
```

## Mandatory Agent Rules

1. **Use `throwWhen` for Boolean Failure Predicates:** Modules SHOULD replace multi-line `if (failurePredicate) { throw new DomainError(...); }` guards with `throwWhen(failurePredicate, () => new DomainError(...))` from `@de-braighter/sdk`.
2. **Use `throwUnless` Whenever TypeScript Type Narrowing Is Required:** Because TypeScript `asserts condition` narrows only positive assertions, callers MUST use `throwUnless(candidate, () => new DomainError(...))` (never `throwWhen(!candidate, ...)`) when narrowing `T | undefined | null` to `T` or narrowing `typeof` / discriminated-union predicates.
3. **Pass Lazy Error Factories Whenever Formatting Messages:** Callers MUST pass a zero-argument factory `() => new CustomError(...)` whenever the error constructs interpolated messages or metadata so zero `Error` allocation occurs on the happy path; pass a direct `Error` instance only when referencing an already-allocated error object.
4. **Always Throw Structured `Error` Subclasses:** Every `ErrorSupplier` passed to `throwWhen` or `throwUnless` MUST return an `Error` instance (preferably a domain-specific subclass carrying structured status or reason fields), never primitives or untyped strings.
5. **Use `get_adoption_kit` on Initial Adoption:** Before refactoring an existing TypeScript repository (`0 -> 1.1.0`), agents SHOULD call MCP `get_adoption_kit({ item_id: "concept-declarative-guard-clauses", repo_id })` and run `adoption/scan-if-throw-candidates.mjs --dir ./src --dry-run` to classify `throwUnless` narrowing sites versus `throwWhen` predicate sites safely.

## DO and DON'T Examples

### DO: Combine `throwUnless` for Type Narrowing and `throwWhen` With Lazy Error Factories

```ts
import { throwUnless, throwWhen } from "@de-braighter/sdk";

export function verifyTenantQuota(principal: Principal | undefined, usedUnits: number, maxUnits: number): string {
  throwUnless(principal, () => new UnauthorizedError("Authentication required."));
  throwWhen(usedUnits > maxUnits, () => new QuotaExceededError(`Tenant ${principal.tenantId} exceeded ${maxUnits} units.`));
  return principal.tenantId;
}
```

### DON'T: Use Negated `throwWhen(!x, ...)` With Non-Null `!` Bypasses or Eagerly Format Heavy Errors

```ts
// Broken: throwWhen(!principal, ...) cannot narrow Principal | undefined, forcing unsafe principal! assertions,
// and new QuotaExceededError(...) allocates formatted strings + stack traces on every valid request!
throwWhen(!principal, new UnauthorizedError("Authentication required."));
throwWhen(usedUnits > maxUnits, new QuotaExceededError(`Tenant ${principal!.tenantId} exceeded ${maxUnits} units.`));
```
