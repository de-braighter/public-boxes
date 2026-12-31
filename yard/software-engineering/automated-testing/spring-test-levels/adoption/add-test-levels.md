---
description: "Adds plain tests, module tests against PostgreSQL and the test of the tests to a Spring Boot service, new or existing."
---

# Adding the Test Levels to a Spring Boot Service

A container runtime such as Docker must run on the computer.

## A Service From the Starter

1. Copy `files/src/` over the starter of `arch-modular-spring-service`, and remove `InMemoryProductCatalog.java`.
2. Add the content of `files/test-dependencies.xml` to the dependencies in `pom.xml`, and delete the file.
3. Run `./mvnw --batch-mode verify`. The first run downloads the PostgreSQL image.
4. Start the service with `./mvnw spring-boot:test-run`. It brings its own database and throws it away at the end.

In production the service needs `spring.datasource.url`, `username` and `password` from its environment.

## A Service That Exists

1. Add the test dependencies and `TestDatabase` with the major version of your production database. Import it in one test, and let the others stay on H2.
2. Without Flyway, take the schema of production as the first migration and set `spring.flyway.baseline-on-migrate` for the databases that exist.
3. Move one test after the other. A test that now fails has found a difference that production has too.
4. Add `TestRulesTest` with the rule on databases last, once H2 is out of `pom.xml`.
5. List the tests with `@Disabled`. Repair each, or delete it together with a person who knows what it was for.
