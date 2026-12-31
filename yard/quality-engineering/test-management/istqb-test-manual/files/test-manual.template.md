---
description: "Operational ISTQB Test Manual covering preflight setup, automated and container suite execution, exploratory charters, defect triage, and sign-off."
---

# ISTQB Operational Test Manual — `{project_name}`

## Table of Contents

- [Environment Setup and Preflight Verification](#environment-setup-and-preflight-verification)
- [Automated Test Execution Runbook](#automated-test-execution-runbook)
- [Exploratory and Session-Based Testing Protocol](#exploratory-and-session-based-testing-protocol)
- [Defect Reporting and Triage Procedure](#defect-reporting-and-triage-procedure)
- [Release Readiness and Sign-Off Checklist](#release-readiness-and-sign-off-checklist)

## Environment Setup and Preflight Verification

Verify pinned runtime versions, clean working-tree state, deterministic lockfile installation (`npm ci`), and local container daemon readiness prior to executing test cycles. Reference [ISTQB Test Strategy](./test-strategy.md) and [ISTQB Test Concept](./test-concept.md).

## Automated Test Execution Runbook

| Execution Scope | Exact Command | Expected Pass Output |
| :--- | :--- | :--- |
| **Static Governance & AST Audit** | `npm run validate` | Zero schema, AST, readability, or security findings |
| **Component & Protocol Suite** | `npm test` | `100%` passing `node:test` assertions |
| **Disposable Container E2E Suite** | `npm run test:e2e` | All parallel Linux containers pass with zero residue |

## Exploratory and Session-Based Testing Protocol

Execute time-boxed (`45`-minute) Session-Based Test Management (SBTM) charters for high-risk (`R1`/`R2`) workflows:
- **Charter Mission:** Target boundary, persona, and risk hypothesis under investigation.
- **Session Notes:** Concrete inputs tried, anomalies observed, and environment timestamps.
- **Debrief Outcome:** Any reproducible anomaly MUST be converted into an automated regression test.

## Defect Reporting and Triage Procedure

```mermaid
flowchart LR
  Detect["Defect Detected (CI / E2E / Exploratory Session)"] --> Report["Structured Defect Record (Severity S1-S4 + Repro Steps + Spec ID)"]
  Report --> Triage["Triage Gate (Block Release on S1/S2 | Schedule S3/S4)"]
  Triage --> Regression["Fix + Mandatory Automated Regression Test"]
```

Every defect report MUST record:
1. **Governing Specification & Test Item:** Brief/Blueprint ID and module or CLI surface.
2. **Deterministic Reproduction:** Exact command, input fixture, expected output, and actual output.
3. **ISTQB Severity & Priority:** `S1`–`S4` severity (per `test-strategy.md`) and `P1`–`P3` remediation urgency.

## Release Readiness and Sign-Off Checklist

1. Confirm `npm run compile`, `npm run validate`, `npm test`, and `npm run build` exit `0` with zero git diff drift.
2. Confirm full parallel E2E container verification (`npm run test:e2e`) exits `0` with zero open `S1` or `S2` defects.
3. Confirm `test-strategy.md`, `test-concept.md`, and `test-manual.md` reflect all active specifications.
