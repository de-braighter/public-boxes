---
id: brochure-istqb-test-manual
type: brochure
status: active
item_id: concept-istqb-test-manual
tagline: "Copy-pasteable ISTQB test execution runbooks, exploratory charters, and defect triage protocols."
headline: "Give every engineer, QA lead, and release manager one deterministic operational test handbook."
summary: "Human product brochure for concept-istqb-test-manual covering preflight environment setup, CLI/container runbooks, SBTM charters, and S1-S4 triage."
target_audience:
  - "Release & QA Engineers"
  - "Tech Leads & On-Call Responders"
  - "New Team Members"
highlights:
  - "Extracts exact package.json scripts, Node/Docker preflights, E2E scenarios, and CI gates automatically"
  - "Standardizes 45-minute Session-Based Test Management (SBTM) exploratory testing charters"
  - "Defines unambiguous S1-S4 defect reporting, CI failure handling, and release sign-off checklists"
tags:
  - brochure
  - quality-engineering
  - istqb
  - test-manual
  - runbook
---

# ISTQB Operational Test Manual — Product Showcase

## Executive Pitch

When a release deadline approaches or a nightly container suite fails, engineers cannot afford tribal knowledge about how to run isolated E2E scenarios, structure an exploratory testing session, or triage a blocker defect. Completing the three-box ISTQB chain (`Strategy -> Concept -> Manual`), `concept-istqb-test-manual` extracts your repository's real scripts, runtime versions, container suites, and workflows into an operational `docs/testing/test-manual.md` handbook.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Test Execution** | Engineers guess CLI flags or skip Docker E2E checks locally | Exact command-and-pass-criterion table extracted directly from `package.json` and `e2e/` |
| **Exploratory Testing** | Unstructured clicking whose findings vanish after release | Time-boxed SBTM charters converting every discovered edge case into a permanent regression test |
| **Defect Triage** | Inconsistent bug reports and ad-hoc hotfix decisions | Structured defect schema + `S1`–`S4` triage flow tied directly to `test-strategy.md` |

## What Is Inside the Box

- **Normative Test Manual Datasheet (`datasheet.md`):** Five-section operational contract linked to `test-concept.md`.
- **Starter Template (`files/test-manual.template.md`):** Copy-ready English runbook, SBTM charter protocol, and sign-off checklist.
- **Four-Tier Companion Skill (`specyard-istqb-test-manual`):** Extracts live scripts, `.node-version`, E2E scenarios, and CI workflows via `--dry-run` -> `--confirm`.

## Adoption Impact

- **Day-One Tester Productivity:** Any engineer or auditor can verify preflights and execute the full test pyramid without hand-holding.
- **Closed-Loop Regression Hardening:** Ensures exploratory and CI findings permanently strengthen the automated test suite.
