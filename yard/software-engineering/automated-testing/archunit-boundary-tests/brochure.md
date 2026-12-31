---
id: brochure-archunit-boundary-tests
type: brochure
status: active
item_id: concept-archunit-boundary-tests
tagline: "Architecture rules for Java and Spring Boot that fail the build instead of waiting for a review."
headline: "Keep the hexagon of your Java service intact on every build."
summary: "Human product brochure for concept-archunit-boundary-tests: ArchUnit rules on JUnit 5 for the zones domain, port and adapter."
target_audience:
  - "Java & Spring Boot Tech Leads"
  - "Software Architects"
  - "Platform Teams"
highlights:
  - "Stops a domain class from using Spring, JPA or an adapter"
  - "Runs in Maven, Gradle and the IDE as a normal JUnit 5 test, without starting Spring"
  - "One starter file covers a single hexagon and a modular monolith"
tags:
  - brochure
  - software-engineering
  - testing
  - java
---

# Boundary Tests for Java With ArchUnit — Product Showcase

## Executive Pitch

A Java service starts with clean layers and loses them one quick import at a time. A reviewer misses it, and later a business rule cannot be tested without a database. This box puts the rules of the hexagon into one JUnit test. The build names the class and the forbidden dependency, whether a person or an agent wrote it.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Boundaries** | A wrong import is found in review, or not at all | The build fails and names class and rule |
| **Domain** | Spring and JPA types creep into business code | The inner zones know only Java and each other |
| **Setup** | Every team writes its own rules | One starter file with five rules, tested with ArchUnit 1.5.1 on Java 21 |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** what a broken rule means and how it may be fixed.
- **Starter (`files/HexagonBoundaryTest.java`):** five rules, ready to copy; only the package name changes.

## Adoption Impact

- **Small first step:** one test dependency and one file.
- **Fits Ports and Adapters:** the box provides the architecture tests that `arch-ports-and-adapters` asks for, so a Java team can adopt both together.
