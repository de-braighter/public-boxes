---
id: shop-automated-testing
type: shop
status: active
sector: software-engineering
summary: >-
  Specialist shop for deterministic unit, contract, and protocol integration testing.
when_to_visit: >-
  When setting up test runners, writing unit/AST verification suites, or testing
  CLI and MCP stdio protocol roundtrips.
when_not_to_visit: >-
  For production runtime input validation (`schema-validation`) or general TypeScript
  source structure (`typescript-coding`).
tags:
  - shop
  - testing
---

# Automated Testing Specialist Shop

Welcome to `software-engineering/automated-testing`. Favor zero-overhead, deterministic test runners built into the target runtime before adopting heavy third-party test frameworks.

## Advisor Decision Questions

1. **Runtime Sufficiency:** Does the native runtime test runner (`node:test`) cover your assertion, subtest, and lifecycle needs without extra bundler layers? Choose `concept-node-native-testing`.
2. **Boundary Fidelity:** Are transport adapters (such as MCP over `stdio`) tested over real child-process pipes alongside fast pure-core unit tests?
3. **Architecture Erosion Protection:** Does the repository separate pure domain logic (`src/core/**`) from outer adapters or compile derived artifacts? Pair `concept-node-native-testing` with `concept-architectural-fitness-functions` to enforce layer direction, module line-count budgets, and zero artifact drift continuously.
4. **Java Services:** Does a Java or Spring Boot service adopt `arch-ports-and-adapters`? Choose `concept-archunit-boundary-tests`; it provides the same capability `architecture-tests` on JUnit 5.
5. **Clean-Room Full-System Linux Verification:** Do CLI binaries, multi-repo Git flows, local/HTTP servers, or headless AI agents need black-box end-to-end verification without developer workstation contamination or port collisions? Adopt `concept-disposable-container-e2e-harness` for parallel `docker run --rm` ephemeral Linux scenario runners.
6. **Spring Boot With a Database:** Do tests use H2 or mocks where production uses PostgreSQL? Adopt `concept-spring-test-levels` for plain tests of rules, module tests on a real database, and a test that refuses skipped tests.
7. **Angular With a Backend:** Does nobody test both sides together before a release? Adopt `concept-angular-test-levels` for page tests, a few browser journeys against the real backend, and an accessibility scan.
