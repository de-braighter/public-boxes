---
id: arch-ports-and-adapters
type: architecture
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
scope: "{src,tests}/**"
summary: >-
  Polyglot three-zone Hexagonal Architecture (domain, port, adapter) enforcing
  single-operation ISP ports, Left-Domain/Right-Infra mappers, Optional-to-Entity
  read bridges, and edge-only protocol error translation.
tags:
  - architecture
  - hexagonal
  - ports-and-adapters
  - polyglot
  - domain-isolation
  - interface-segregation
category: application-architecture
adoption:
  tier: hybrid
  script: adoption/scan-hexagon-boundaries.mjs
  guide: adoption/adopt-ports-and-adapters.md
when_to_use:
  - "Backend services and modular monoliths integrating replaceable databases (SQL/JPA), gRPC/REST clients, message brokers, or object storage"
  - "Multi-transport applications exposing the same domain operations over REST, gRPC, messaging, or CLI while testing domain logic in milliseconds without infrastructure"
when_not_to_use:
  - "Local-first developer CLIs or MCP servers reading local specification files without external databases or network adapters (use arch-shared-core-adapters)"
  - "Throwaway one-file scripts or static asset websites with zero domain invariants"
cost:
  complexity: 3
  setup_effort: 3
  operational_overhead: 1
  token_footprint: 2
constraints:
  allowed_stacks:
    - typescript-node
    - python
    - go
    - dotnet
    - rust
    - java
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-readable-code-and-naming
  requires_capabilities:
    - architecture-tests
  conflicts_with:
    - arch-shared-core-adapters
    - arch-microservices
---

# Polyglot Three-Zone Ports and Adapters (Hexagonal Architecture)

Traditional layered services (`Controller -> Service -> Repository`) tangle business rules with ORM annotations, SQL queries, and HTTP/gRPC wire types, making unit tests dependent on live infrastructure and blocking transport reuse. `arch-ports-and-adapters` establishes a strict, zero-lock-in (`allowed_packages: []`) **three-zone hexagon** (`domain`, `port`, `adapter`) with **one interface per operation (ISP)**, standardized **Left-Domain / Right-Infrastructure mappers**, and room for proxies generated from a typed contract to eliminate pass-through boilerplate. It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Domain models and domain services remain 100% free of ORM, HTTP, gRPC, and environment SDK imports | Requires explicit `BiDirectionalMapper` / `Mapper` conversions at adapter boundaries |
| Single-operation ISP (`Create*`, `Read*`, `Update*`, `Delete*`, `Search*`, `Apply*`) prevents monolithic God Services | Increases interface count compared to multi-method services (mitigated by services generated from a typed contract) |
| Swapping PostgreSQL, DynamoDB, gRPC, or in-memory test fakes touches zero lines inside `domain/` or `port/` | Demands automated architectural fitness checks so cross-adapter shortcuts never creep in |

## Structural Datasheet

```mermaid
flowchart LR
  RestIn["adapter/in/rest (HTTP Controller + Problem Details Advice)"] --> InPort["port/in/*UseCase (Create, Read, Update, Delete, Search, Apply)"]
  GrpcIn["adapter/in/grpc (gRPC Service + Status Translator)"] --> InPort
  Service["domain/service/*Service (Declarative Proxy or Manual Class)"] -. "implements" .-> InPort
  Service --> Model["domain/model/* (Pure Business Entities & Domain Errors)"]
  Service --> OutPort["port/out/*OutPort (Single-Operation Driven Contracts)"]
  PersistenceOut["adapter/out/{jpa,sql} (Persistence Entity + BiDirectionalMapper + Repo)"] -. "implements" .-> OutPort
  RpcOut["adapter/out/{grpc,rest} (Remote Client + Wire Mapper)"] -. "implements" .-> OutPort
```

```text
src/                              # Or src/modules/<bounded-context>/ for modular monoliths
  domain/
    model/                        # Pure business objects, value types, semantic domain errors
    service/                      # Single-operation services implementing port/in & orchestrating port/out
  port/
    in/                           # Single-operation UseCase contracts (what the application CAN DO)
    out/                          # Single-operation OutPort contracts (what the application NEEDS)
  adapter/
    in/
      rest/                       # HTTP endpoints, wire DTO mappers, centralized RFC 9457 error handler
      grpc/                       # gRPC service handlers, protobuf mappers, Status translators
    out/
      jpa/ (or sql/)              # Persistence entities, BiDirectionalMapper<Domain, Entity>, repositories
      grpc/ (or rest/)            # Outbound RPC/HTTP clients and wire mappers
      fakes/                      # Deterministic in-memory OutPort fakes for fast unit/contract tests
```

## Mandatory Agent Rules

1. **Three-Zone Inward-Only Dependency Law:** Dependencies MUST point strictly inward (`adapter -> port <- domain/service -> domain/model`):
   - `domain/model` MUST NOT import from `domain/service`, `port`, `adapter`, or external I/O/ORM/transport libraries.
   - `port/in` and `port/out` MUST import only `domain/model` and standard language types.
   - `domain/service` MUST import only `domain/model` and `port/{in,out}` (never `adapter/**` or raw `process.env` / OS globals).
   - `adapter/in` and `adapter/out` MUST NOT import each other; inbound controllers MUST invoke `port/in/*UseCase` rather than calling outbound repositories directly.
2. **Single-Operation Interface Segregation (ISP):** Authors MUST slice ports, domain services, and adapters **one contract per operation** (`CreateUseCase` / `CreateOutPort`, `CreateAll*`, `Read*`, `Update*`, `UpdateAll*`, `Delete*`, `DeleteAll*`, `Search*`, `Apply*`, `MessageSendOutPort`). Multi-operation God Services and catch-all application repositories are prohibited.
3. **Optional-to-Entity Read Bridge:** `ReadOutPort<EntityType, IdentifierType>` MUST return an optional/nullable result (`Optional<EntityType>`, `EntityType | undefined`, or `Option<EntityType>`), while `ReadUseCase<EntityType, IdentifierType>` MUST return `EntityType` directly. The Domain Service MUST bridge absent records by raising a structured domain `ResourceNotFound` error.
4. **Directional Mapper Convention (`Left = Domain`, `Right = Infrastructure`):** Persistence entities (`*JpaEntity`, SQL row structs) and external wire DTOs/protobufs MUST stay inside `adapter/` and convert via `BiDirectionalMapper<LeftModel, RightModel>` (`toRight`: Domain -> Infrastructure; `toLeft`: Infrastructure -> Domain; batch `toRights` / `toLefts`), one-way `Mapper<InputModel, OutputModel>`, or explicit `NoOp*` mappers.
5. **Uniform Search and Pagination Contract:** Paginated queries MUST pass a transport-agnostic `SearchRequest` (`pageNumber`, `pageSize`, `sortBy`, `sortDirection`, `parameters`) through `SearchUseCase` and `SearchOutPort`, returning `SearchResponse<EntityType>` with `totalCount` preserved across adapter mapping (`SearchResponse.of` / `replaceSearchResponseData`) and capped `pageSize` limits enforced at `adapter/in/`.
6. **Transport-Agnostic Domain Errors and Edge Translation:** `domain/` MUST raise semantic domain errors via factory constructors (`ResourceNotFound`, `Validation` carrying field-level error lists, `IllegalArgument`, `InvalidState`, `AccessDenied`, `UnsupportedOperation`). Mapping domain errors to HTTP status codes (RFC 9457 `application/problem+json` / `@RestControllerAdvice`) or gRPC `Status` codes MUST occur exclusively inside `adapter/in/`.
7. **Dual-Mode Mixing and Boundary Verification:** Operations MAY mix manual classes (for custom validation, multi-port orchestration, or bespoke queries) with declarative proxies generated from a typed contract (for standard delegation) within the same service. Repositories MUST enforce zone boundaries using automated fitness tests (`files/hexagon-boundary-fitness.template.test.ts` for TypeScript, `concept-archunit-boundary-tests` for Java) and shared port-contract tests (`files/port-contract.template.test.ts`).

## DO and DON'T Examples

### DO: Single-Operation Ports, Optional-to-Entity Bridge, and Left/Right Adapter Mapping

```ts
// port/in/read-activity-use-case.ts & port/out/read-activity-out-port.ts
export interface ReadActivityUseCase {
  read(activityId: string): Promise<Activity>;
}
export interface ReadActivityOutPort {
  read(activityId: string): Promise<Activity | undefined>;
}

// domain/service/read-activity-service.ts — bridges undefined -> ResourceNotFoundError
export function bindReadActivityService(outPort: ReadActivityOutPort): ReadActivityUseCase {
  return {
    async read(activityId: string): Promise<Activity> {
      const found = await outPort.read(activityId);
      if (!found) throw ResourceNotFoundError.of(activityId);
      return found;
    },
  };
}

// adapter/out/sql/sql-create-activity-adapter.ts — Left = Domain, Right = SQL Row
export function bindSqlCreateActivityAdapter(options: {
  readonly repository: ActivityRowRepository;
  readonly mapper: BiDirectionalMapper<Activity, ActivityRow>;
}): CreateActivityOutPort {
  return {
    async create(activity: Activity): Promise<Activity> {
      const savedRow = await options.repository.insertRow(options.mapper.toRight(activity));
      return options.mapper.toLeft(savedRow);
    },
  };
}
```

### DON'T: God Services, Leaky ORM/HTTP Types in Domain, or Inbound-to-Outbound Shortcuts

```ts
// VIOLATION 1: Inbound HTTP handler bypasses port/in and imports adapter/out directly
// VIOLATION 2: Domain/Port exposes SQL driver PoolClient and HTTP status codes
import { postgresActivityRepo } from "../../out/sql/postgres-activity-repo.ts";
import type { PoolClient } from "pg";

export interface ActivityGodService {
  create(client: PoolClient, payload: unknown): Promise<{ httpStatus: number }>;
  update(client: PoolClient, payload: unknown): Promise<void>;
  delete(id: string): Promise<void>;
  exportCsv(): Promise<Buffer>;
}
```
