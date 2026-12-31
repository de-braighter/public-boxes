---
id: brochure-ports-and-adapters
type: brochure
status: active
item_id: arch-ports-and-adapters
tagline: "Polyglot three-zone Hexagonal Architecture with single-operation ISP ports and standalone starters."
headline: "Isolate pure business rules from databases and wire protocols while testing use cases in milliseconds."
summary: >-
  Human product brochure for arch-ports-and-adapters showcasing 3-zone inward
  boundaries, single-operation ports, Left/Right mappers, and hybrid adoption.
target_audience:
  - "Chief & Principal Architects"
  - "Backend & Full-Stack Tech Leads"
  - "Product Engineering Teams (TS, Java, C#, Python, Go, Rust)"
highlights:
  - "Enforces clean domain, port/{in,out}, and adapter/{in,out} boundaries across six polyglot stacks"
  - "Eliminates monolithic God Services via focused single-operation Create, Read, Update, Delete, Search, and Apply ports"
  - "Standardizes Left-Domain / Right-Infrastructure mappers, SearchRequest pagination, and edge RFC 9457 error translation"
  - "Ships standalone TypeScript and Java starters, boundary fitness tests, port contract harnesses, and a hybrid brownfield scanner"
tags:
  - brochure
  - software-engineering
  - architecture
  - hexagonal
  - ports-and-adapters
  - polyglot
---

# Polyglot Three-Zone Ports and Adapters — Product Showcase

## Executive Pitch

Conventional `Controller -> Service -> Repository` applications calcify fast: database annotations leak into domain objects, services balloon into thousand-line "God Classes", and testing a single business rule requires booting databases and HTTP servers. `arch-ports-and-adapters` delivers a battle-tested, zero-lock-in (`allowed_packages: []`) Hexagonal Architecture across TypeScript, Java, C#, Python, Go, and Rust — pairing strict three-zone boundaries (`domain`, `port`, `adapter`) and single-operation Interface Segregation with ready-to-copy starters and automated boundary fitness tests.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Infrastructure Coupling** | ORM entities, SQL queries, and HTTP status codes leak throughout service logic | `domain/` and `port/` stay 100% pure; persistence and wire models stay quarantined inside `adapter/` |
| **Service Granularity** | Bloated multi-method services with 10+ injected repositories | Focused single-operation `*UseCase` and `*OutPort` contracts (`Create`, `Read`, `Update`, `Delete`, `Search`, `Apply`) |
| **Adapter Swappability** | Replacing PostgreSQL, DynamoDB, or REST with gRPC triggers risky core rewrites | Out-adapters swap behind `BiDirectionalMapper<Domain, Infra>` with zero domain edits |
| **Verification Speed** | Slow, flaky mock-heavy or full-container tests for routine domain logic | Millisecond unit tests against deterministic port fakes plus shared port-contract suites |

## What Is Inside the Box

- **Normative Architecture Datasheet (`datasheet.md`):** Seven enforceable rules covering three-zone inward dependencies, single-operation ISP, the `Optional -> Entity` (`ResourceNotFound`) read bridge, `Left = Domain / Right = Infrastructure` mappers, uniform `SearchRequest`/`SearchResponse` pagination, and inbound edge error translation.
- **Standalone TypeScript & Java 21 Starters (`files/ports-and-adapters.starter.ts`, `files/PortsAndAdaptersStarter.java`):** Zero-dependency base port contracts, directional mappers, pagination envelopes, semantic domain errors, and a complete feature slice.
- **Automated Test Templates (`files/hexagon-boundary-fitness.template.test.ts`, `files/port-contract.template.test.ts`):** Copy-ready architectural import guard and reusable Out-Port contract test harness.
- **Hybrid Brownfield Adoption Kit (`adoption/scan-hexagon-boundaries.mjs` + `adoption/adopt-ports-and-adapters.md`):** Read-only six-language boundary diagnostic scanner and strangler-migration playbook delivered via `get_adoption_kit`.

## Adoption Impact

- **Predictable Codebase Navigation for Humans and AI:** Uniform `domain`, `port/{in,out}`, and `adapter/{in,out}` zones let engineers and coding agents locate business invariants versus wire mapping instantly.
- **Zero-Boilerplate Synergy:** Works with proxies generated from a typed contract, so standard CRUD services and persistence adapters collapse into two-line declarative contracts while complex operations remain explicit manual classes.
