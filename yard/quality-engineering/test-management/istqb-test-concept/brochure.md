---
id: brochure-istqb-test-concept
type: brochure
status: active
item_id: concept-istqb-test-concept
tagline: "End-to-end ISTQB and ISO 29119-3 Test Concepts with live requirement-to-test traceability."
headline: "Connect every active specification brief directly to prioritized test items and design techniques."
summary: "Human product brochure for concept-istqb-test-concept showcasing Test Basis extraction, black-box/white-box design rules, and automated traceability matrices."
target_audience:
  - "Test Architects & QA Leads"
  - "Regulated Product Owners"
  - "Staff Software Engineers"
highlights:
  - "Extracts active project briefs and blueprints automatically as the official ISTQB Test Basis"
  - "Maps P1-P3 risk priorities to Equivalence Partitioning, Boundary Values, Decision Tables, and State Transitions"
  - "Generates a complete Requirement-to-Test Traceability Matrix verified by Yardmaster CI"
tags:
  - brochure
  - quality-engineering
  - istqb
  - test-concept
  - traceability
---

# ISTQB Project Test Concept (Master and Level Test Plan) — Product Showcase

## Executive Pitch

Even teams with a strong test strategy struggle to answer a simple audit question: *Which concrete requirements are covered by which test techniques, and what is explicitly out of scope?* Building on `concept-istqb-test-strategy`, `concept-istqb-test-concept` inspects your active `briefs/`, `blueprints/`, and automated test suites to produce a rigorous **ISTQB / ISO/IEC/IEEE 29119-3 Test Concept** (`docs/testing/test-concept.md`) complete with risk prioritization, hermetic test-data rules, suspension criteria, and full requirement traceability.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Requirement Traceability** | Manual spreadsheets that fall behind after two sprints | Companion skill scans active `briefs/` and `blueprints/` into a live traceability matrix |
| **Test Design Rigor** | Happy-path assertions missing boundary values and state transitions | Explicit EP, BVA, Decision Table, State Transition, and Red-Team Error Guessing rules |
| **Scope Clarity** | Implicit assumptions around third-party runtimes and cloud boundaries | Documented In-Scope vs. Out-of-Scope feature boundaries reviewed prior to `--confirm` |

## What Is Inside the Box

- **Normative Test Concept Datasheet (`datasheet.md`):** Seven-section ISTQB / ISO 29119-3 contract requiring upstream `test-strategy.md`.
- **Starter Template (`files/test-concept.template.md`):** Structured English template with coverage Mermaid flow and traceability matrix.
- **Four-Tier Companion Skill (`specyard-istqb-test-concept`):** Automated Test Basis analyzer enforcing upstream `test-strategy.md` presence.

## Adoption Impact

- **Zero Orphaned Requirements:** Every active product brief traces visibly to executable verification suites.
- **Sharper Edge-Case Detection:** Formal black-box and white-box design techniques catch boundary and state-machine defects early.
