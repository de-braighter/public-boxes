---
id: shop-test-management
type: shop
status: active
sector: quality-engineering
summary: >-
  Specialist shop for methodological ISTQB and ISO/IEC/IEEE 29119-3 test
  strategies, project test concepts, and operational test manuals backed by skills.
when_to_visit: >-
  When authoring or auditing a project-specific ISTQB Test Strategy, Test
  Concept (Master/Level Test Plan), or operational Test Manual with risk-based traceability.
when_not_to_visit: >-
  For code-level unit test runners, architectural fitness scanners, or Docker
  container test orchestrators (`software-engineering/automated-testing`).
tags:
  - shop
  - quality-engineering
  - test-management
  - istqb
  - iso-29119
  - skills
---

# ISTQB Test Management and Quality Engineering Specialist Shop

Welcome to `quality-engineering/test-management`. Product Boxes in this shop turn concrete project specifications (`briefs/`, `blueprints/`, repositories, and CI gates) into placeholder-free **ISTQB** and **ISO/IEC/IEEE 29119-3** test governance documents backed by project-analyzing companion skills.

## Advisor Decision Questions

1. **Test Policy & Risk Governance (`concept-istqb-test-strategy`):** Does the project need clear product risk classes, test levels, automation pyramid targets, entry/exit criteria, and defect severity definitions? Start here (`docs/testing/test-strategy.md`).
2. **Concrete Release & Feature Planning (`concept-istqb-test-concept`):** Does the project need a concrete ISTQB Test Concept mapping active requirements (`briefs/` & `blueprints/`) to in-scope/out-of-scope test items, black-box/white-box test design techniques, test data, and a traceability matrix? Adopt `concept-istqb-test-concept` (requires `concept-istqb-test-strategy`).
3. **Operational Execution & Defect Triage (`concept-istqb-test-manual`):** Do developers, testers, and release managers need a hands-on runbook covering preflight setup, local/CI/container suite execution, exploratory session charters, defect triage, and release sign-off? Adopt `concept-istqb-test-manual` (requires `concept-istqb-test-concept`).
4. **Proof for an Auditor (`concept-requirement-test-evidence`):** Must each release show which test proved which requirement? The pipeline writes one table from the issue to the result, out of change specifications and test reports.
