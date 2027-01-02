---
id: concept-declarative-interface-components
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "src/**"
summary: >-
  Polyglot declarative interface-component (icomponent) pattern turning
  annotated or descriptor-bound port contracts into startup-validated O(1)
  handler proxies to eliminate pass-through service and adapter boilerplate.
tags:
  - application-architecture
  - interface-components
  - dynamic-proxy
  - hexagonal
  - zero-boilerplate
  - polyglot
category: application-architecture
adoption:
  tier: hybrid
  script: adoption/scan-passthrough-boilerplate.mjs
  guide: adoption/adopt-declarative-interface-components.md
when_to_use:
  - "Hexagonal or contract-driven codebases containing standard CRUD delegation services (create -> outPort.create, read -> Optional.orElseThrow) and map -> repository -> map adapters"
  - "Repositories mixing zero-boilerplate declarative operations for routine flows with manual classes for custom validation or multi-port orchestration"
when_not_to_use:
  - "Operations with multi-step branching, cross-aggregate invariants, or bespoke SQL/RPC orchestration (implement the same port interface as a manual class instead)"
  - "Ultra-small scripts without port interfaces or dependency injection boundaries"
cost:
  complexity: 2
  setup_effort: 2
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
  conflicts_with: []
---

# Declarative Interface Components (`icomponent` Zero-Boilerplate Contract Proxies)

Strict single-operation architectures such as [Polyglot Three-Zone Ports and Adapters](../ports-and-adapters/datasheet.md) (`arch-ports-and-adapters`) keep responsibilities razor-sharp, yet 60–80% of standard persistence and RPC operations perform identical plumbing (`outPort.create(entity)` or `mapper.toRight -> repository.save -> mapper.toLeft`). `concept-declarative-interface-components` codifies the **`icomponent` pattern** across six polyglot stacks (`allowed_packages: []`): declarative port contracts bind directly to reusable `MethodHandler` components, validate their metadata at startup, and dispatch in `O(1)` — while preserving a zero-caller-change escape hatch to manual classes whenever custom logic appears. It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Eliminates repetitive 15–30 line pass-through `*ServiceImpl` and `*AdapterImpl` classes, cutting AI token footprint | Stack traces pass through one thin `InterfaceComponentInterceptor` frame before entering `MethodHandler` |
| Startup `ClassMetadataValidator` and `MethodHandlerMap` precomputation catch missing bindings before traffic arrives | Method names on declarative contracts must match the bound handler's expected operation signature |
| Seamless per-operation mix: callers depend only on the port interface, never knowing whether a proxy or manual class backs it | Requires discipline to graduate an operation to a manual class as soon as custom business rules arise |

## Structural Datasheet

```mermaid
flowchart TD
  Contract["Declarative Port Interface / Contract Descriptor"] --> Extract["1. Extract ClassMetadata & Generic MethodMetadata"]
  Extract --> Validate["2. Run ClassMetadataValidators (Fail-Fast Startup Check)"]
  Validate --> Resolve["3. Ordered MethodHandlerResolver Chain -> O(1) MethodHandlerMap"]
  Resolve --> Proxy["4. Runtime Proxy / Generic Handler Component"]
  Proxy --> Branch{"Three-Branch Invocation Dispatch"}
  Branch -- "Native default method" --> DefaultExec["Invoke Default Interface Implementation"]
  Branch -- "Diagnostic toString / inspect" --> Identity["Return Deterministic Component Identity"]
  Branch -- "Contract operation" --> Handle["handler.handle(arguments, methodMetadata)"]
```

| Stack | Idiomatic `icomponent` Realization (`allowed_packages: []`) | Startup Validation Mechanism |
| :--- | :--- | :--- |
| **Java (`java`)** | `@Handler`-annotated interface + `java.lang.reflect.Proxy` (or Spring `FactoryBean` + `ImportBeanDefinitionRegistrar`) | `ClassMetadataValidator` throws `BeanInstantiationException` / startup error |
| **C# (`dotnet`)** | `[Handler]` interface attribute + `System.Reflection.DispatchProxy` or Roslyn Source Generator | Startup DI registration validator checks generic bindings and handler coverage |
| **TypeScript (`typescript-node`)** | Descriptor factory `createInterfaceComponent(descriptor, registry)` backed by standard ES `Proxy` | Synchronous `validateContractMetadata` runs inside factory before returning proxy |
| **Python (`python`)** | `typing.Protocol` + descriptor factory binding `__getattr__` against a validated `MethodHandlerMap` | Import/bootstrap validator verifies every `Protocol` callable maps to a handler |
| **Go (`go`)** | Generic single-operation handler structs (`NewCreateService[Entity](outPort)`, `NewMappedCreateAdapter[Domain, Row](repo, mapper)`) | Compile-time Go interface satisfaction + constructor `nil`-dependency panics at `main` |
| **Rust (`rust`)** | Generic struct adapters (`DeclarativeCreateService<P>`, `MappedCreateAdapter<R, M>`) implementing the port `trait` | Compile-time trait bounds (`impl<E, P: CreateOutPort<E>> CreateUseCase<E>`) |

## Mandatory Agent Rules

1. **Declarative-Only for Pure Plumbing, Manual for Custom Logic:** Agents MUST use declarative interface components exclusively when an operation's behavior is 100% specified by its port contract and typed handler attributes (`outPort`, `repository`, `mapper`, `queryFactory`, or RPC endpoint). As soon as an operation requires custom domain validation, multi-port orchestration, or bespoke queries, agents MUST implement that specific port interface as a manual class/function.
2. **Deterministic Ordered Handler Resolution (`O(1)` Dispatch):** Component factories MUST resolve handlers once at startup through an ordered `MethodHandlerResolver` chain — (1) method-level `@Handler` binding, (2) type/contract-level `@Handler` binding, (3) custom resolvers, and (4) optional default fallback — storing the result in an immutable `O(1)` `MethodHandlerMap`. Unresolved contract methods MUST fail startup immediately.
3. **Fail-Fast Pre-Traffic Metadata Validation:** Every `ClassMetadataValidator` / `ContractMetadataValidator` MUST run during bootstrap (before serving requests) to verify generic type parameter bindings, required configuration attributes (`repository`, `mapper`, `outPort`), and method signature alignment. Optional unwired target attributes MUST default explicitly to a fail-fast `UnsupportedOperation` handler (`UnsupportedMethodHandler` / `UnsupportedOutPortAdapter`) rather than `null`.
4. **Three-Branch Proxy Interceptor Discipline:** Proxy interceptors MUST (a) execute native `default` interface methods directly (caching `MethodHandle` bindings on JVM runtimes), (b) answer diagnostic methods (`toString`, `Symbol.toStringTag`, equality checks on proxy identity) without handler lookup, and (c) route contract operations to `handler.handle(arguments, methodMetadata)`.
5. **Zero-Leak Caller Transparency (Escape-Hatch Law):** Callers (inbound controllers, sibling domain services, and unit tests) MUST type dependencies solely against the port interface (`CreateActivityUseCase`, `CreateActivityOutPort`) and MUST NOT import `@Handler` annotations, proxy factories, or `MethodHandler` internals.

## DO and DON'T Examples

### DO: Mix a Declarative Persistence Adapter With a Manual Validating Domain Service

```ts
// Declarative Out-Adapter: zero pass-through class needed (files/interface-component.starter.ts)
export const sqlCreateActivityAdapter: CreateOutPort<Activity> =
  createMappedCreateAdapterComponent({
    contractName: "SqlCreateActivityAdapter",
    mapper: activityRowMapper,
    saveRecord: (row) => activityTable.insert(row),
  });

// Manual Domain Service implementing CreateUseCase<Activity> because custom validation is required
export function bindCreateActivityService(
  createOutPort: CreateOutPort<Activity>,
): CreateUseCase<Activity> {
  return {
    async create(activity: Activity): Promise<Activity> {
      if (activity.name.trim().length === 0) {
        throw DomainValidationError.of([
          { entity: "Activity", property: "name", message: "must not be blank" },
        ]);
      }
      return createOutPort.create({ ...activity, active: true });
    },
  };
}
```

### DON'T: Resolve Handlers Lazily Per Request or Cram Business Branching Into Metadata

```ts
// VIOLATION 1: No startup validation — missing "create" handler crashes mid-request in production
// VIOLATION 2: Smuggling business rules as string expressions inside proxy annotations
export const brokenDynamicService = new Proxy(
  {},
  {
    get(_target, methodName) {
      return (payload: unknown) => globalLookup(String(methodName))(payload);
    },
  },
);
```
