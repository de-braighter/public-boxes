---
description: "Concrete project ISTQB and ISO/IEC/IEEE 29119-3 Test Concept mapping active specifications to test items, techniques, and traceability."
---

# ISTQB Test Concept — `{project_name}`

## Table of Contents

- [Test Basis and Test Items](#test-basis-and-test-items)
- [In-Scope and Out-of-Scope Features](#in-scope-and-out-of-scope-features)
- [Risk-Based Test Prioritization](#risk-based-test-prioritization)
- [Test Design Techniques and Coverage Rules](#test-design-techniques-and-coverage-rules)
- [Test Data and Test Environment Concept](#test-data-and-test-environment-concept)
- [Suspension, Resumption, and Sign-Off Criteria](#suspension-resumption-and-sign-off-criteria)
- [Requirement-to-Test Traceability Matrix](#requirement-to-test-traceability-matrix)

## Test Basis and Test Items

Reference the upstream [ISTQB Test Strategy](./test-strategy.md), active requirement briefs, technical blueprints, and deployable repositories constituting the concrete Test Basis and Test Items.

## In-Scope and Out-of-Scope Features

| Scope Category | Concrete Capabilities and Quality Attributes | Rationale |
| :--- | :--- | :--- |
| **In-Scope** | Core domain invariants, schema/protocol boundaries, security scanners, CLI commands, and container E2E flows | Directly governed by active project specifications |
| **Out-of-Scope** | Third-party cloud hypervisor internals and upstream Node.js / V8 engine unit suites | Verified upstream; covered at boundary contract level only |

## Risk-Based Test Prioritization

| Priority | Risk Class | Concrete Project Subsystems | Required Verification Suites |
| :---: | :---: | :--- | :--- |
| **P1** | `R1` Critical | Security boundaries, trust boundaries, phase isolation, mandatory override approvals | Negative unit tests + red-team E2E guardrail container |
| **P2** | `R2` High | Schema parsing, Custom Shop inheritance, remote MCP transport, upgrade chains | Deterministic integration & live protocol roundtrip suites |
| **P3** | `R3` Moderate | Catalog formatting, CLI help diagnostics, telemetry summaries | Component unit assertions |

## Test Design Techniques and Coverage Rules

```mermaid
flowchart LR
  BB["Black-Box Techniques (Equivalence Partitioning, Boundary Values, Decision Tables, State Transitions)"] --> Suites["Executable Suites & Charters"]
  WB["White-Box & Experience-Based (Statement/Branch Coverage, Error Guessing, Exploratory Charters)"] --> Suites
```

- **Equivalence Partitioning (EP) & Boundary Value Analysis (BVA):** Applied to numeric limits (such as `1`–`5` cost scores, `250`-line module caps, `<= 3` parameters/nesting, SemVer boundaries, and lease expiration dates).
- **Decision Table Testing:** Applied to multi-condition governance logic (allowlist/blocklist assortment intersections vs. mandatory purchases vs. active CRM override leases).
- **State Transition Testing:** Applied to lifecycle progressions (`draft -> active -> deprecated`, two-tier telemetry `off -> granted -> crm-sync -> revoked -> purged`, and three-PR phase gates).

## Test Data and Test Environment Concept

All automated suites MUST synthesize self-contained ephemeral fixtures inside `os.tmpdir()` (or `/tmp` inside `--network none` non-root Linux containers) using dynamically generated synthetic tokens rather than production credentials or shared persistent databases.

## Suspension, Resumption, and Sign-Off Criteria

- **Suspension Criteria:** Broken TypeScript compilation, corrupted lockfile/container base build, or `S1` security regression halts downstream release verification.
- **Resumption Criteria:** Restored green build and passing regression test covering the root cause.
- **Sign-Off Criteria:** All `P1`–`P3` suites green on CI, zero open `S1`/`S2` defects, and complete traceability across active specifications.

## Requirement-to-Test Traceability Matrix

| Specification ID | Concrete Test Item | Verification Level & Suite |
| :--- | :--- | :--- |
| `brief-01` | Core domain specification | `tests/*.test.ts` + `e2e/scenarios/*.mjs` |
