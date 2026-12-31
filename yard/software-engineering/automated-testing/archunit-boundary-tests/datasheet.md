---
id: concept-archunit-boundary-tests
type: concept
status: active
version: "1.0.0"
scope: "src/{main,test}/java/**"
summary: >-
  ArchUnit tests on JUnit 5 that keep the three zones of a Java hexagon
  (domain, port, adapter) apart on every build.
tags:
  - software-engineering
  - testing
  - fitness-functions
  - architecture
  - java
category: automated-testing
when_to_use:
  - "Java and Spring Boot services adopting arch-ports-and-adapters, with one hexagon or one hexagon per module"
  - "Codebases where agents add classes quickly and a forbidden import must fail the build"
when_not_to_use:
  - "Services that do not run on the JVM (TypeScript uses concept-architectural-fitness-functions)"
  - "Single-package tools without layers"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - java
  allowed_packages:
    - com.tngtech.archunit:archunit-junit5
  min_team_size: 1
  requires: []
  provides:
    - architecture-tests
  requires_capabilities: []
  conflicts_with: []
---

# Boundary Tests for Java With ArchUnit

This product box provides the capability `architecture-tests` for Java. It turns the zone rules of [Ports and Adapters](../../application-architecture/ports-and-adapters/datasheet.md) into tests that read the compiled classes, so an import of an adapter in the domain fails `mvn test` or `gradle test`. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Reads bytecode, so it also finds a dependency without an import line, such as a full class name in a method body | Needs a compiled project; it does not run on source files alone |
| Runs as a normal JUnit 5 test in Maven, Gradle and the IDE, without a Spring context | Adds one test dependency |
| One file holds all rules, for one hexagon or one per module | Relies on the package names `domain`, `port` and `adapter` |

## Structural Datasheet

```mermaid
flowchart LR
  Build["mvn test / gradle test"] --> Suite["HexagonBoundaryTest (JUnit 5 + ArchUnit)"]
  Suite --> Model["domain.model: only itself and java.."]
  Suite --> Ports["port: domain.model"]
  Suite --> Services["domain.service: port and domain.model"]
  Suite --> Adapters["adapter.in and adapter.out: never each other"]
```

```text
pom.xml or build.gradle(.kts)     # com.tngtech.archunit:archunit-junit5, scope test
src/main/java/<package>/{domain/{model,service},port/{in,out},adapter/{in,out}}/
src/test/java/<package>/HexagonBoundaryTest.java
```

## Mandatory Agent Rules

1. **Keep the Suite in the Build:** A repository that adopts this box MUST hold the rules of `files/HexagonBoundaryTest.java` in `src/test/java` and MUST run them in the normal test phase. A build MUST NOT skip or filter them.
2. **Point the Suite at the Application:** `@AnalyzeClasses(packages = ...)` MUST name the root package of the application and MUST exclude test classes. The rule on `domain.model` MUST NOT allow an empty result, because it is the proof that the package name is right.
3. **Fix the Dependency, Not the Rule:** When a rule fails, agents MUST move the class or add a port. They MUST NOT add an exception, a freeze store, or a wider package pattern without a Design Note.
4. **Keep Frameworks out of the Inner Zones:** `domain.model`, `domain.service` and `port` MUST NOT depend on Spring, Jakarta or persistence types. Wiring of domain services belongs to a `@Configuration` class outside these zones.
5. **Pin the Version:** The build MUST name one exact version of `archunit-junit5`. The starter was run with version `1.5.1` on Java 21.

## DO and DON'T Examples

### DO: Pin the Dependency and Name the Application's Package

```xml
<dependency>
  <groupId>com.tngtech.archunit</groupId>
  <artifactId>archunit-junit5</artifactId>
  <version>1.5.1</version>
  <scope>test</scope>
</dependency>
```

```java
@AnalyzeClasses(packages = "ch.example.shop", importOptions = ImportOption.DoNotIncludeTests.class)
class HexagonBoundaryTest { /* rules of files/HexagonBoundaryTest.java */ }
```

### DON'T: Silence a Broken Rule

```java
// VIOLATION: the exception hides that the domain knows a persistence class
classes().that().resideInAPackage("..domain.model..")
    .and().doNotHaveSimpleName("Order")
    .should().onlyDependOnClassesThat().resideInAnyPackage("..domain.model..", "java..");
```
