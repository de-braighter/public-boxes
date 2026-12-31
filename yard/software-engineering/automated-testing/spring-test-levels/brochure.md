---
id: brochure-spring-test-levels
type: brochure
status: active
item_id: concept-spring-test-levels
tagline: "Tests that run on your real database and that nobody can quietly switch off."
headline: "Green means that it works, not that the test was skipped."
summary: "Human product brochure for concept-spring-test-levels: plain tests for rules, module tests against PostgreSQL, and a test that watches the tests."
target_audience:
  - "Java & Spring Boot Teams"
  - "Tech Leads"
  - "Teams That Build With Coding Agents"
highlights:
  - "PostgreSQL in a container for every build, started by the test itself"
  - "Domain rules tested in milliseconds, without Spring"
  - "A test that refuses skipped tests, fixed waits and stand-in databases"
tags:
  - brochure
  - software-engineering
  - testing
  - java
---

# Test Levels for Spring Boot — Product Showcase

## Executive Pitch

Many Spring projects test against H2 and learn in production that PostgreSQL behaves differently. Others start the whole application to check one sum. And an agent under pressure may switch the failing test off. This box sorts that out: fast tests for rules, real tests for modules, and a guard for both.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Database** | H2 in tests, PostgreSQL in production | PostgreSQL in both |
| **Speed** | Each test starts Spring | Rules run without Spring |
| **Skipped Tests** | Found by chance, months later | The build fails and names the test |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** which test goes where, and what they must never do to a failing one.
- **Starter (`files/`):** the test database, a migration, a repository with SQL, and one test per level. It fits the starter of `arch-modular-spring-service`.
- **Guide (`adoption/`):** how a service with H2 moves over step by step.

## Adoption Impact

- **Needs Docker:** on each developer's computer and on the build machine. The hosted Linux runners of GitHub have it.
- **A bonus for daily work:** `./mvnw spring-boot:test-run` starts the service with a fresh database, with nothing to install.
