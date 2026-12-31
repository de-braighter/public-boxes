---
id: concept-change-specification
type: concept
status: active
version: "1.0.0"
scope: "docs/specs/**"
summary: >-
  One short Markdown file per change states the goal and numbered acceptance
  criteria, a person approves it, and a check finds the test of each criterion.
tags:
  - ai-engineering
  - sdlc
  - requirements
  - acceptance-criteria
  - traceability
category: requirements
adoption:
  tier: ai-guided
  guide: adoption/introduce-specifications.md
  why_not_deterministic: "What a change shall achieve and who approves it is agreed by people."
when_to_use:
  - "Changes that alter what a person can do, where agents write the code"
  - "Teams that must show which test proves which requirement"
when_not_to_use:
  - "Small fixes, updates of packages and work without a visible effect (the issue is enough)"
  - "Decisions on architecture (use concept-design-notes-workflow)"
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
    - concept-portable-agent-skills
  provides:
    - acceptance-criteria
  requires_capabilities: []
  conflicts_with: []
---

# Change Specification

This product box puts a short agreement between issue and code. An agent drafts it from the issue, a person approves it, and each criterion later appears in the name of a test. The file lies beside the code, so an agent finds it and a reviewer sees it in the same pull request. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Misunderstandings surface before the code exists | One more file per larger change |
| A check shows a criterion without a test | It finds the name in a test, not whether the test is good |
| Works with any issue tracker whose keys look like `SHOP-123` | Someone must take the time to approve |

## Structural Datasheet

```mermaid
flowchart LR
  Issue["Issue SHOP-123"] --> Draft["docs/specs/SHOP-123-*.md, status draft"]
  Draft -- "a person approves" --> Approved["status approved"]
  Approved --> Code["Code and tests named SHOP-123 AC-n"]
  Code --> Done["status done"]
  Done --> Check["check-change-specifications.mjs"]
```

```text
docs/specs/SHOP-123-voucher-code.md     # goal, criteria AC-1, AC-2, ..., open questions
tools/checks/concept-change-specification/check-change-specifications.mjs
```

## Mandatory Agent Rules

1. **Specify Before Code:** A change that alters what a person can do MUST have a specification with `status: approved` before agents write its code. Agents MUST write the draft through the skill `change-specification-draft`, starting with `--dry-run`.
2. **Never Approve Alone:** Agents MUST NOT set `status: approved` without the yes of a person to these criteria.
3. **Ask Instead of Guessing:** What the issue leaves open MUST stand under "Open Questions". An approved specification MUST say "None." there.
4. **Observable Criteria:** Each criterion MUST have Given, When and Then, and MUST describe what a person or a calling system can observe. Class names, tables and frameworks MUST NOT stand there.
5. **Name the Criterion in Its Test:** Each criterion MUST be named by at least one automated test in the form `SHOP-123 AC-1`.
6. **Finish in the Same Pull Request:** The pull request that completes the change MUST set `status: done`. The check then requires a test for each criterion.
7. **Change the Agreement First:** When the work shows that a criterion is wrong, agents MUST change the specification and get a new yes before they change the code.
8. **Run the Check in CI:** CI MUST run `check-change-specifications.mjs`.

## DO and DON'T Examples

### DO: A Criterion That a Person Can Observe, and Its Test

```markdown
### AC-2: An expired voucher changes nothing

- **Given** a cart of CHF 100 and a voucher that ended yesterday
- **When** the customer enters its code
- **Then** the total stays CHF 100 and a message says that the voucher has ended
```

```java
@Test
@DisplayName("SHOP-123 AC-2: an expired voucher changes nothing")
void anExpiredVoucherChangesNothing() { /* ... */ }
```

### DON'T: A Solution in Place of a Behaviour

```markdown
### AC-2: VoucherService returns an empty Optional
```
