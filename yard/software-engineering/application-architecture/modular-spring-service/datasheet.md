---
id: arch-modular-spring-service
type: architecture
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "src/{main,test}/java/**"
summary: >-
  One deployable Spring Boot service of business modules: each module shows a
  small public part, hides the rest, and Spring Modulith checks it on every build.
tags:
  - software-engineering
  - architecture
  - java
  - spring-boot
  - modular-monolith
category: service-architecture
adoption:
  tier: ai-guided
  guide: adoption/start-or-migrate.md
  why_not_deterministic: "Which classes form a business module is a decision about the domain, not a mechanical move of files."
when_to_use:
  - "New Spring Boot backends that one or a few teams deploy as one unit"
  - "Spring Boot services sorted by controller, service and repository, where every change touches all layers"
when_not_to_use:
  - "Parts that need their own scaling, release or data store from the first day (split them into services)"
  - "Java services without Spring"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - java-spring
  allowed_packages:
    - org.springframework.modulith:spring-modulith-starter-core
    - org.springframework.modulith:spring-modulith-starter-test
  min_team_size: 1
  requires: []
  provides:
    - module-boundaries
  requires_capabilities: []
  conflicts_with: []
---

# Modular Spring Boot Service

This product box starts a Spring Boot backend that stays one deployable unit and still has clear inner borders. Each direct subpackage of the application class is one business module, and Spring Modulith fails the build when a module reaches into another. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| A change of one business area stays in one package | The team must agree on the modules, and change them when the domain teaches better |
| A module can be tested without starting the others | Adds the dependency Spring Modulith |
| A module can become a service later, since others know only its public part | One deployment: a memory leak in one module affects all |

## Structural Datasheet

```mermaid
flowchart LR
  Web["HTTP /api/orders"] --> Order["module order"]
  Order -- "public interface ProductCatalog" --> Catalog["module catalog"]
  Order -. "event OrderPlaced" .-> Listener["any module that reacts"]
  Build["mvn verify"] --> Test["ModuleBoundaryTest"]
  Test --> Order
  Test --> Catalog
```

```text
src/main/java/example/shop/
  ShopApplication.java          # every direct subpackage is one module
  catalog/                      # public part: interface, records, events
    internal/                   # controllers, services, persistence: hidden from other modules
  order/
    internal/
src/test/java/example/shop/
  ModuleBoundaryTest.java       # no access to internals, no cycles
  order/PlaceOrderTest.java     # starts order and what it uses
```

## Mandatory Agent Rules

1. **Cut by Business Area:** Each direct subpackage of the application class MUST be named after a business area. Packages such as `controller`, `service`, `repository`, `util` or `common` MUST NOT stand there.
2. **Show Little:** Only interfaces, records and events that another module needs MUST lie in the package of the module itself. Everything else MUST lie in `internal` and SHOULD be package-private.
3. **Keep the Boundary Test:** `ModuleBoundaryTest` MUST run in the normal build. Agents MUST NOT open a module, exclude a package or skip the test to make a build pass without a Design Note.
4. **No Cycles:** Two modules MUST NOT depend on each other. A module that reacts to another MUST listen to its event instead of being called.
5. **No Shared Tables:** A module MUST NOT read or write the tables of another module, nor use its entities.
6. **Test per Module:** Each use case MUST have an `@ApplicationModuleTest` that goes in through the public door, such as HTTP, and checks answers and published events.
7. **Errors as Problem Documents:** HTTP errors MUST be answered as `application/problem+json` (RFC 9457), as `application.yaml` and `UnknownProductException` show.
8. **Check the Request at the Door:** Request records MUST carry Bean Validation constraints, and controllers MUST take them with `@Valid`.
9. **Pin the Versions:** `pom.xml` MUST name exact versions of the Spring Boot parent and the Spring Modulith BOM. The starter was run with Spring Boot 4.2.1, Spring Modulith 2.2.0 and Java 21.

A module that hides replaceable infrastructure MAY use the zones of [Ports and Adapters](../ports-and-adapters/datasheet.md) below `internal`.

## DO and DON'T Examples

### DO: Use the Public Part and Tell Others by an Event

```java
@Service
class OrderService {
    private final ProductCatalog productCatalog;            // interface of the module catalog
    private final ApplicationEventPublisher eventPublisher; // others react to OrderPlaced
}
```

### DON'T: Reach Into Another Module

```java
import example.shop.catalog.internal.InMemoryProductCatalog; // VIOLATION: ModuleBoundaryTest fails

@ApplicationModule(type = ApplicationModule.Type.OPEN)       // VIOLATION: switches the check off
package example.shop.catalog;
```
