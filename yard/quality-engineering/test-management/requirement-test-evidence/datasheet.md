---
id: concept-requirement-test-evidence
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{docs/specs,evidence,tools}/**"
summary: >-
  Writes one table per release that leads from each issue and its acceptance
  criteria to the tests that name them and to the results of that run.
tags:
  - quality-engineering
  - traceability
  - evidence
  - audit
  - junit
category: test-evidence
adoption:
  tier: ai-guided
  guide: adoption/add-test-evidence.md
  why_not_deterministic: "What an auditor wants to see, and for how long, differs per organisation."
when_to_use:
  - "Teams that must prove to an auditor or a customer that each requirement was tested"
  - "Repositories with change specifications whose criteria are named in tests"
when_not_to_use:
  - "Teams whose test cases live in a product such as Xray or Zephyr"
  - "Teams without such a duty; concept-change-specification already asks for a test per criterion"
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
    - concept-change-specification
  provides:
    - test-evidence
  requires_capabilities:
    - test-levels
  conflicts_with: []
---

# Evidence From Issue to Test Result

This product box writes down what was proven for a release. It reads the criteria of [Change Specifications](../../../ai-engineering/sdlc-workflows/change-specification/datasheet.md) and the reports of JUnit, Vitest and Playwright, and joins them in one table. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Nobody keeps a table of tests by hand | Only criteria that a test names appear with a result |
| A finished criterion without a passed test fails the run | Each release runs all tests once more |
| The table is Markdown and needs no product | Storing it for years is up to you |

## Structural Datasheet

```mermaid
flowchart LR
  Issue["issue SHOP-123"] --> Specification["docs/specs: AC-1, AC-2"]
  Specification --> Test["test named SHOP-123 AC-1"]
  Test --> Report["reports of JUnit, Vitest, Playwright"]
  Report --> Evidence["evidence/test-evidence.md with the revision"]
  Specification --> Evidence
  Evidence -- "same revision" --> Image["label of the released image"]
```

```text
tools/write-test-evidence.mjs
.github/workflows/evidence.yml     # for each tag v*, runs all tests
backend/pom.xml                    # with surefire-names.xml of this box
evidence/test-evidence.md          # written by the run, not committed
```

## Mandatory Agent Rules

1. **Name the Criterion:** The visible name of a test MUST hold its criterion, such as `@DisplayName("SHOP-123 AC-1: …")` or `it('SHOP-123 AC-1: …')`. A comment does not reach the report.
2. **Prove, Do Not Label:** A test MUST NOT name a criterion that it does not check. Agents MUST show in the pull request which assertion proves it.
3. **Never Write Evidence:** Agents MUST NOT edit `evidence/`, a report or a published table. Evidence comes only from a run.
4. **Leave Failures Visible:** A failed or skipped test MUST stay in the table. Agents MUST NOT repeat a run until it is green without naming the cause.
5. **Do Not Rewrite the Past:** A specification with `status: done` MUST NOT change its criteria. A new wish is a new specification.
6. **No Personal Data:** Names of tests and criteria MUST NOT hold data of real people.

## DO and DON'T Examples

### DO: Say What Is Proven

```java
@Test
@DisplayName("SHOP-123 AC-2: an expired voucher changes nothing")
void ignoresAnExpiredVoucher() { … }
```

### DON'T: Collect Criteria

```java
@DisplayName("SHOP-123 AC-1 SHOP-123 AC-2 SHOP-124 AC-1: voucher works") // VIOLATION: which assertion proves which?
```
