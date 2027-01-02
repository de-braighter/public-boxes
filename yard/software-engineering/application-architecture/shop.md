---
id: shop-application-architecture
type: shop
status: active
sector: software-engineering
summary: >-
  Specialist shop for application, service, and CLI/MCP system architectures,
  hexagonal ports and adapters, and declarative interface-component proxies.
when_to_visit: >-
  When structuring a new repository, defining module and process boundaries,
  separating domain logic from CLI, HTTP, gRPC, or persistence adapters, or
  eliminating pass-through service and adapter boilerplate.
when_not_to_visit: >-
  For language-level TypeScript coding style (`typescript-coding`), input schema
  parsing (`schema-validation`), or test runners (`automated-testing`).
tags:
  - shop
  - architecture
  - hexagonal
  - ports-and-adapters
  - interface-components
---

# Application Architecture Specialist Shop

Welcome to `software-engineering/application-architecture`. Our advisor defaults to the lowest-complexity architecture that satisfies your repository's runtime, infrastructure, and team constraints.

## Advisor Decision Questions

1. **Local-First Tooling vs. Replaceable Driven Infrastructure:**
   - Exposing CLI, stdio MCP, or local HTTP transports over local filesystem data without external databases or network clients? Choose **`arch-shared-core-adapters`**.
   - Building a backend service with replaceable outbound infrastructure (SQL/JPA, gRPC, REST, queues, object storage) requiring isolated persistence/wire models, directional mappers, and deterministic port fakes? Choose **`arch-ports-and-adapters`**.
2. **Domain Isolation and Single-Operation ISP:** Where do pure domain models, single-operation `port/in` use cases, and `port/out` infrastructure contracts live so `adapter/in` and `adapter/out` never couple directly?
3. **Eliminating Pass-Through CRUD and Adapter Boilerplate:** Does your hexagonal or contract-driven service contain standard delegation services (`create -> outPort.create`) and `map -> repository -> map` adapters? Pair **`arch-ports-and-adapters`** with **`concept-declarative-interface-components`**.
4. **Self-Describing Contract-and-Weave Hexagons:** Building a service whose CRUD, state transitions, AsyncAPI message cascades, REST/MCP doors, and browser dry-runs derive directly from `openapi.yaml`, `asyncapi.yaml`, `rules.yaml`, and `weave.yaml`? Choose **`arch-declarative-hexagon-weave`**.
5. **One Spring Boot Service With Several Business Areas:** Starting a Spring Boot backend, or untangling one that is sorted by controller, service and repository? Choose **`arch-modular-spring-service`**. Add the zones of **`arch-ports-and-adapters`** inside a module that must hide replaceable infrastructure.
