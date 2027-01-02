---
id: brochure-declarative-interface-components
type: brochure
status: active
item_id: concept-declarative-interface-components
tagline: "Eliminate repetitive pass-through service and adapter classes with startup-validated O(1) contract proxies."
headline: "Keep strict single-operation hexagonal boundaries while deleting 70% of CRUD delegation boilerplate."
summary: >-
  Human product brochure for concept-declarative-interface-components showcasing
  the 4-stage icomponent proxy engine, polyglot starters, and manual escape hatch.
target_audience:
  - "Principal & Staff Engineers"
  - "Platform & Framework Architects"
  - "Backend Product Teams (TS, Java, C#, Python, Go, Rust)"
highlights:
  - "Turns declarative port contracts directly into runtime components without pass-through implementation classes"
  - "Validates handler bindings and generic metadata at startup while dispatching contract calls in O(1)"
  - "Preserves a zero-caller-change escape hatch so any single operation graduates cleanly to a manual class"
  - "Includes standalone TypeScript and Java 21 proxy engines plus a six-language pass-through boilerplate scanner"
tags:
  - brochure
  - software-engineering
  - application-architecture
  - interface-components
  - hexagonal
  - polyglot
---

# Declarative Interface Components (`icomponent`) — Product Showcase

## Executive Pitch

Engineering teams love the testability and clarity of single-operation Hexagonal Architecture — until they have to write dozens of identical 25-line classes that merely forward `service.create(entity)` to `outPort.create(entity)` or map a domain object to a database row and back. `concept-declarative-interface-components` solves the Hexagonal Boilerplate Paradox across six polyglot stacks (`allowed_packages: []`): routine delegation services and persistence/RPC adapters become two-line declarative contracts backed by startup-validated `O(1)` handler proxies, while complex operations remain ordinary manual classes.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Standard CRUD Slice** | Requires 4–6 boilerplate implementation classes repeating `toRight -> save -> toLeft` | Collapses routine services and adapters into concise declarative contract bindings |
| **Configuration Safety** | Ad-hoc dynamic dispatch fails mid-request in production when a handler is missing | `ClassMetadataValidator` and `MethodHandlerMap` fail fast at startup before traffic arrives |
| **Evolving Business Rules** | Framework lock-in makes adding custom validation to one endpoint painful | Callers inject only the port interface; swapping one proxy for a manual class touches zero callers |
| **AI Context Efficiency** | Thousands of lines of repetitive pass-through classes dilute LLM context windows | Ultra-compact `token_footprint: 1` contracts highlight genuine business logic immediately |

## What Is Inside the Box

- **Normative Technical Datasheet (`datasheet.md`):** Five strict agent rules governing contract-as-component boundaries, ordered `MethodHandlerResolver` precedence, fail-fast startup validation with `UnsupportedOperation` defaults, three-branch proxy interception, and six-stack realization idioms (JVM/CLR proxies, TS/Python descriptor proxies, Go/Rust generic handler structs).
- **Standalone TypeScript & Java 21 Proxy Starters (`files/interface-component.starter.ts`, `files/InterfaceComponentStarter.java`):** Self-contained, zero-dependency `icomponent` engines complete with metadata validators, default-method dispatch, and ready-to-use hexagonal CRUD/mapper handlers.
- **Hybrid Boilerplate Scanner & Playbook (`adoption/scan-passthrough-boilerplate.mjs` + `adoption/adopt-declarative-interface-components.md`):** Read-only six-language scanner locating pure delegation classes ready to collapse into declarative interface components.

## Adoption Impact

- **Best of Both Worlds:** Delivers RAD-level development speed for standard CRUD and RPC operations without compromising clean inward-only hexagonal boundaries.
- **Lower Defect Surface & Maintenance Cost:** Centralizes transaction, Optional-unwrapping, and `Left/Right` mapper execution inside thoroughly tested `MethodHandler` building blocks instead of hand-copied adapter code.
