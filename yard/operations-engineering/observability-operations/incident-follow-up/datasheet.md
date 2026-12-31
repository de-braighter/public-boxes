---
id: concept-incident-follow-up
type: concept
status: active
version: "1.0.0"
scope: "{docs/incidents,docs/runbook,operations}/**"
summary: >-
  Turns an incident into an issue, a test and an entry in the runbook, and
  refuses to close it before all three exist. Includes two alerts for Grafana.
tags:
  - operations-engineering
  - incidents
  - runbook
  - alerting
  - grafana
  - postmortem
category: observability-operations
adoption:
  tier: ai-guided
  guide: adoption/start-incident-follow-up.md
  why_not_deterministic: "Who is on call, and which fault is worth waking someone, is agreed by people."
when_to_use:
  - "Teams that run their own service and see the same fault twice"
  - "Services with Grafana and the measurements of concept-spring-operations-view"
when_not_to_use:
  - "Teams whose incidents live in a product such as PagerDuty or Opsgenie with reviews of its own"
  - "Libraries and tools that nobody operates"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks: []
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-ai-first-markdown
  provides:
    - incident-follow-up
  requires_capabilities:
    - service-telemetry
  conflicts_with: []
---

# Incident Follow-Up

This product box makes sure that a team learns from an incident. Each one gets a short report in the repository. The report closes only when a test guards the cause and the runbook says what to do. The alerts ship with their entries. It extends [Operations View for Spring Boot](../spring-operations-view/datasheet.md) and follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Nothing counts as done while the fault could return unseen | Each incident costs one to two hours afterwards |
| The person on call finds the first steps in the alert | Someone must keep the runbook true |
| Reports are Markdown and reach Confluence with the mirror box | An incident of the network or a supplier needs a test of how the service bears it |

## Structural Datasheet

```mermaid
flowchart LR
  Alert["alert in Grafana"] -- "names" --> Runbook["docs/runbook/"]
  Alert --> Incident["docs/incidents/2027-01-14-orders-refused.md: open"]
  Incident --> Issue["issue"]
  Issue --> Test["test that names the issue"]
  Incident --> Runbook
  Test --> Check["tools/check-incidents.mjs"]
  Runbook --> Check
  Check --> Closed["status: closed"]
```

```text
docs/incidents/2027-01-14-orders-refused.md   # example of a report
docs/runbook/service-errors.md                # one entry per alert
docs/runbook/service-silent.md
operations/alerts.yaml                        # two alerts for Grafana
tools/check-incidents.mjs
```

## Mandatory Agent Rules

1. **Help First, Write Later:** While an incident runs, agents MUST put the shortest way back to a working service first. They MUST NOT change anything in production, and MUST name the command for the person on call.
2. **Write What Is Known:** A report MUST hold times and facts that a log, a chart or a person confirms. A guess MUST be called a guess.
3. **Name No Culprit:** A report MUST NOT name the person who made the change. It says why the change could pass unnoticed.
4. **Protect People:** Reports MUST NOT hold names of customers, their data, addresses of machines or secrets. A weakness that is still open MUST NOT be described.
5. **Red Before Green:** The test MUST fail on the state that caused the incident, and MUST name the issue, such as `SHOP-204`. Agents MUST show that failing run in the pull request.
6. **Close With Proof:** Agents MUST NOT set `status: closed` while `node tools/check-incidents.mjs` fails, and MUST NOT write a test that only names the issue.
7. **Few Alerts:** A new alert MUST name its entry in the runbook, and needs the yes of the people who will be woken up.

## DO and DON'T Examples

### DO: A Test That Would Have Rung

```java
/** SHOP-204: a slow payment held every connection to the database. */
@Test
void ordersGoThroughWhileThePaymentIsSlow() { … }
```

### DON'T: Blame or Hope

```markdown
## Cause

A colleague forgot to test the release.   <!-- VIOLATION: names a person, not a cause -->

## What Changes

- We will be more careful.                <!-- VIOLATION: nothing changes -->
```
