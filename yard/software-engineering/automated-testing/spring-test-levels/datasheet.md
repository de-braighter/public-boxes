---
id: concept-spring-test-levels
type: concept
status: active
version: "1.0.0"
scope: "src/test/java/**"
summary: >-
  Three levels of tests for Spring Boot: rules in plain JUnit, modules against
  a real PostgreSQL in a container, and rules that keep the tests honest.
tags:
  - software-engineering
  - testing
  - java
  - spring-boot
  - testcontainers
category: automated-testing
adoption:
  tier: ai-guided
  guide: adoption/add-test-levels.md
  why_not_deterministic: "Which rule of the domain deserves a plain test, and which path a module test, depends on the service."
when_to_use:
  - "Spring Boot services that keep data in a relational database"
  - "Services whose tests use H2 or mocks of the repository and miss faults of the real database"
when_not_to_use:
  - "Build machines without a container runtime (Testcontainers needs one)"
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
    - com.tngtech.archunit:archunit-junit5
    - org.flywaydb:flyway-database-postgresql
    - org.postgresql:postgresql
    - org.springframework.boot:spring-boot-starter-flyway
    - org.springframework.boot:spring-boot-starter-jdbc
    - org.springframework.boot:spring-boot-testcontainers
    - org.testcontainers:testcontainers-postgresql
  min_team_size: 1
  requires: []
  provides:
    - test-levels
  requires_capabilities: []
  conflicts_with: []
---

# Test Levels for Spring Boot

This product box says which test goes where. A rule of the domain is tested without Spring in milliseconds. A module is tested through its public door against the database of production. A last test reads the other tests and refuses those that prove nothing. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| SQL, migrations and constraints run on the real database in every build | Each computer that builds needs Docker or another container runtime |
| Domain rules need no Spring context, so their tests stay fast | Starting the container adds seconds to a build |
| An agent cannot switch a failing test off unseen | The rules find `@Disabled`, not a test with a weak assertion |

## Structural Datasheet

```mermaid
flowchart LR
  Build["mvn verify"] --> Plain["Plain test: OrderServiceTest"]
  Build --> Module["Module test: PlaceOrderTest"]
  Build --> Rules["Test of the tests: TestRulesTest"]
  Module --> Database["TestDatabase: PostgreSQL in a container"]
  Migration["db/migration/V1__create_product.sql"] -- "Flyway" --> Database
  Run["mvn spring-boot:test-run"] --> Database
```

```text
src/main/resources/db/migration/V1__create_product.sql
src/main/java/example/shop/catalog/internal/JdbcProductCatalog.java
src/test/java/example/shop/
  TestDatabase.java                  # one PostgreSQL for all tests of a context
  TestApplication.java               # starts the service on your computer with that database
  TestRulesTest.java                 # no @Disabled, no Thread.sleep, no H2
  order/PlaceOrderTest.java          # module test through HTTP
  order/internal/OrderServiceTest.java  # plain test of the rule
test-dependencies.xml                # for the dependencies of pom.xml
```

## Mandatory Agent Rules

1. **Plain Test First:** A rule of the domain, such as a price or a limit, MUST be tested without a Spring context. Its collaborators MUST be small hand-written classes or records, not mocks of types that the module owns.
2. **Module Test Through the Door:** Each use case MUST have an `@ApplicationModuleTest` that goes in through HTTP or an event and imports `TestDatabase`.
3. **The Database of Production:** Tests MUST run on the same database product and major version as production. H2, HSQLDB and Derby MUST NOT stand in for it.
4. **Schema by Migration Only:** Tables MUST come from the Flyway migrations, in tests as in production. Tests MUST NOT create tables on their own.
5. **Pin the Image:** `TestDatabase` MUST name the major version of the image. The tag `latest` MUST NOT be used.
6. **Never Switch Off:** Agents MUST NOT add `@Disabled`, delete a failing test, or loosen an assertion to make a build pass. They MUST fix the cause, or ask a person.
7. **Wait for a Condition:** A test MUST NOT wait with `Thread.sleep`.
8. **Fail First:** A test for a fault MUST be seen failing before the fix.
9. **Keep `TestRulesTest`:** It MUST run in the normal build, and its package MUST be the root package of the application.

## DO and DON'T Examples

### DO: Test the Rule Without Spring

```java
@ParameterizedTest
@CsvSource({"1, 249.00", "3, 747.00"})
void theTotalIsThePriceOfAllPieces(int quantity, BigDecimal total) {
    assertThat(orderService.placeOrder("LOOM-1", quantity).total()).isEqualByComparingTo(total);
}
```

### DON'T: Switch Off, Wait, or Replace the Database

```java
@Disabled("fails sometimes")         // VIOLATION: TestRulesTest fails
@Test
void placesAnOrder() throws InterruptedException {
    Thread.sleep(2000);              // VIOLATION: TestRulesTest fails
}
```
