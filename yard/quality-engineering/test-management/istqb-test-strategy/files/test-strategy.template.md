---
description: "Project-tailored ISTQB Test Strategy defining product risk taxonomy, test levels, entry/exit criteria, and defect severity."
---

# ISTQB Test Strategy — `{project_name}`

## Table of Contents

- [Test Objectives and Scope](#test-objectives-and-scope)
- [Product Risk Taxonomy and Risk Levels](#product-risk-taxonomy-and-risk-levels)
- [Test Levels and Automation Pyramid](#test-levels-and-automation-pyramid)
- [Entry and Exit Criteria](#entry-and-exit-criteria)
- [Defect Management and Severity Classification](#defect-management-and-severity-classification)
- [Test Independence, Tools, and Environments](#test-independence-tools-and-environments)

## Test Objectives and Scope

State the primary quality objectives (functional correctness, security boundaries, regression prevention, deterministic builds) for `{project_name}` and how testing reduces residual release risk.

## Product Risk Taxonomy and Risk Levels

```mermaid
flowchart LR
  Likelihood["Failure Likelihood (Low / Medium / High)"] --> Matrix["ISTQB Risk Class (R1 Critical | R2 High | R3 Moderate | R4 Low)"]
  Impact["Business & Technical Impact (Low / Medium / High)"] --> Matrix
  Matrix --> Depth["Required Test Levels & Design Rigor"]
```

| Risk Class | Likelihood x Impact | Representative Quality Risks | Mandatory Mitigation & Test Depth |
| :--- | :---: | :--- | :--- |
| **R1 — Critical** | High x High | Security boundary bypass, data corruption, silent governance violation | Automated unit + negative contract + black-box E2E blocking every release |
| **R2 — High** | Medium x High | Schema/protocol incompatibility, broken migration chain | Deterministic contract tests and multi-hop integration verification |
| **R3 — Moderate** | Medium x Medium | CLI diagnostic wording or non-critical edge formatting | Unit test coverage and automated static AST validation |
| **R4 — Low** | Low x Low | Cosmetic documentation layout | Automated Markdown lint check |

## Test Levels and Automation Pyramid

| ISTQB Test Level | Target System Boundary | Execution Cadence | Target Share |
| :--- | :--- | :--- | :---: |
| **Component (Unit) Testing** | Pure domain modules, parsers, schemas, and scanners | Every local run and pull request | `~65%` |
| **Component Integration Testing** | Filesystem loaders, compiler pipelines, and protocol transports | Every pull request | `~25%` |
| **System / End-to-End Testing** | Compiled CLI binaries, Git workflows, and network processes in clean Linux containers | Daily schedule and pre-release dispatch | `~10%` |

## Entry and Exit Criteria

| Test Level | Entry Criteria | Exit Criteria (Definition of Done) |
| :--- | :--- | :--- |
| **Component & Integration** | Active governing Brief and Blueprint; clean TypeScript build | `100%` passing automated tests, zero lint/security findings, zero `R1`/`R2` open defects |
| **System / E2E** | Green integration CI on `main`; reproducible container image build | `100%` passing lifecycle & guardrail scenarios with zero container residue |

## Defect Management and Severity Classification

| Severity | Definition | Release Gate Impact |
| :--- | :--- | :--- |
| **S1 — Blocker** | Security breach, data loss, crash, or bypassed governance gate | Immediate merge/release freeze until resolved with regression test |
| **S2 — Major** | Incorrect feature behavior without safe workaround | Must be resolved prior to release tag |
| **S3 — Minor** | Degraded diagnostics or non-blocking edge defect | Scheduled for next sprint with documented workaround |
| **S4 — Trivial** | Editorial or cosmetic defect | Non-blocking backlog fix |

## Test Independence, Tools, and Environments

Document the separation between specification authoring (`briefs/`, `blueprints/`), automated CI inspection, clean-room container E2E execution, and human review gates.
