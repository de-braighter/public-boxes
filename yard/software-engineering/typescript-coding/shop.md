---
id: shop-typescript-coding
type: shop
status: active
sector: software-engineering
summary: >-
  Specialist shop for reusable TypeScript module design, type safety, error
  handling, file size bounds, and ESM import conventions.
when_to_visit: >-
  Before authoring or refactoring TypeScript source files (`src/**/*.ts`) to
  apply strict typing, pure-function boundaries, error structure, and module sizing rules.
when_not_to_visit: >-
  For high-level system topology (`application-architecture`), external schema
  libraries (`schema-validation`), or test runner setup (`automated-testing`).
tags:
  - shop
  - typescript
  - coding-rules
---

# TypeScript Coding Specialist Shop

Welcome to `software-engineering/typescript-coding`. Items in this shop govern how everyday TypeScript modules, types, functions, and errors are written so both humans and AI agents can read and modify code safely.

## Advisor Decision Questions

1. **Runtime Target:** Are you targeting modern Node.js ESM (`>= 22.18`) with strict compiler checks (`strict`, `noUncheckedIndexedAccess`)?
2. **Complexity Ceiling:** Do modules stay under a strict line ceiling with pure core functions separated from edge I/O?
3. **Declarative Precondition Guards:** Do boundary parsers, validators, or policy guards repeat multi-line `if (...) { throw new ... }` blocks? Adopt `concept-declarative-guard-clauses` (`@de-braighter/sdk`) for lazy `throwWhen` predicates and type-narrowing `throwUnless` (`asserts condition`) guards.
