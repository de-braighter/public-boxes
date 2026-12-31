---
id: concept-version-upgrades
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{backend/pom.xml,frontend/package.json,tools/**}"
summary: >-
  One command per step to the next version of Spring Boot or Angular, which
  also changes the code, and a weekly look at how long support still lasts.
tags:
  - software-engineering
  - delivery
  - upgrades
  - spring-boot
  - angular
  - openrewrite
category: delivery-governance
adoption:
  tier: ai-guided
  guide: adoption/upgrade-an-application.md
  why_not_deterministic: "Tools change most of the code. What is left needs someone who reads it."
when_to_use:
  - "Spring Boot from 3.0 with Maven, or Angular with its CLI"
  - "Applications that have fallen behind by one or more versions"
when_not_to_use:
  - "Small updates within a version (concept-supply-chain-checks brings them)"
  - "Spring Boot 2 or AngularJS, which need a plan of their own first"
cost:
  complexity: 2
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - java-spring
    - typescript-angular
  allowed_packages:
    - org.openrewrite.maven:rewrite-maven-plugin
    - org.openrewrite.recipe:rewrite-spring
  min_team_size: 1
  requires:
    - concept-github-squash-delivery
  provides:
    - version-upgrades
  requires_capabilities:
    - test-levels
  conflicts_with: []
---

# Version Upgrades

This product box brings an application to the next version in small steps. [OpenRewrite](https://docs.openrewrite.org) changes Spring Boot code, and `ng update` changes Angular code. An agent repairs what is left, and the tests decide. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Renamed packages, starters and settings change without handwork | Some removed classes are left for a person or an agent |
| Each step is one pull request that can be read and reverted | Three versions behind means three rounds |
| You hear 90 days before support ends | The dates come from endoflife.date, a project of volunteers |

## Structural Datasheet

```mermaid
flowchart LR
  Weekly["every Monday: check-support.mjs"] -- "90 days or less" --> Step["tools/upgrade.mjs spring | angular"]
  Step --> Tool["OpenRewrite or ng update"]
  Tool --> Repair["repair what does not compile"]
  Repair --> Tests["verify and browser journeys"]
  Tests --> Merge["one squash merge per step"]
  Merge --> Step
```

| Step | What changes the code |
| :--- | :--- |
| Spring Boot 3.x to 3.5 | Recipe `UpgradeSpringBoot_3_5` |
| Spring Boot 3.5 to 4.0 | Recipe `UpgradeSpringBoot_4_0`: starters, Jackson 3, tests, settings |
| Spring Boot 4.x to 4.x+1 | The version only. The build names what was removed |
| Angular n to n+1 | The migrations of Angular, also for Material and the lint rules |

## Mandatory Agent Rules

1. **Green Before the Start:** All tests MUST pass before a step. A failing or missing test MUST be repaired or written first, in a pull request of its own.
2. **One Step, One Pull Request:** Each step MUST be a pull request without other changes. Spring Boot and Angular MUST NOT move in the same one.
3. **Let the Tool Go First:** Agents MUST run `node tools/upgrade.mjs` and MUST NOT make by hand what it does. The output of the tool and the repairs by hand MUST be separate commits.
4. **Read What the Tool Did:** Agents MUST read the whole difference. They MUST name in the pull request each change of behaviour, such as a new default.
5. **Never Bend a Test:** An assertion MUST NOT be weakened to pass a step. A changed result is a finding for a person.
6. **Read the Notes:** Agents MUST read the release notes of the step for removed features and new defaults, and MUST name those that concern the project.
7. **No Side Doors:** `--force`, `--legacy-peer-deps` and pinned old versions MUST NOT stay in a finished step without a comment that says when they go.

## DO and DON'T Examples

### DO: Step by Step

```bash
node tools/upgrade.mjs spring      # 3.5 -> 4.0, changes the code
git commit --all --message "chore(deps): SHOP-300 upgrade Spring Boot to 4.0"
./mvnw --batch-mode verify         # names what is left
```

### DON'T: Jump

```bash
sed -i 's/3.4.5/4.2.1/' backend/pom.xml      # VIOLATION: three steps at once, and no recipe ran
npx ng update @angular/core@22 --force       # VIOLATION: skips a version and hides conflicts
```
