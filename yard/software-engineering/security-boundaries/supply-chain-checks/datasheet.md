---
id: concept-supply-chain-checks
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{backend,frontend,tools,.github}/**"
summary: >-
  Weekly updates, a daily comparison of all libraries with known weaknesses, and
  code scanning for a repository with a Maven backend and an npm frontend.
tags:
  - software-engineering
  - security
  - supply-chain
  - dependencies
  - dependabot
  - codeql
category: security-boundaries
adoption:
  tier: ai-guided
  guide: adoption/add-supply-chain-checks.md
  why_not_deterministic: "An existing project usually starts with findings, and people decide which come first."
when_to_use:
  - "Repositories on GitHub with Maven, npm or both"
  - "Teams that must say which releases hold a library with a new weakness"
when_not_to_use:
  - "Teams with a product for this already, such as Snyk, Mend or Renovate with Dependency-Track"
  - "Gradle or pnpm projects, whose lists of dependencies the starter does not name"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 2
  token_footprint: 1
constraints:
  allowed_stacks:
    - java-spring
    - typescript-angular
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-safe-execution-and-boundaries
  provides:
    - dependency-checks
  requires_capabilities: []
  conflicts_with: []
---

# Supply Chain Checks

This product box watches the code that others wrote. [OSV-Scanner](https://google.github.io/osv-scanner/) compares every library with the weaknesses known at osv.dev, in each pull request and once a day. Dependabot proposes updates, and CodeQL reads your own code where the licence allows it. It adds to [Safe Execution and Boundaries](../safe-execution-and-boundaries/datasheet.md) and follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Libraries that others bring along are compared too | A new weakness can stop a pull request that did not cause it |
| Small updates arrive in one pull request per part and week | Someone must read and merge them every week |
| An accepted weakness has a reason and an end | After at most 90 days the question comes back |

## Structural Datasheet

```mermaid
flowchart LR
  Bot["Dependabot, weekly"] --> Pull["pull request"]
  Pull --> Check["tools/check-dependencies.mjs"]
  Clock["every morning"] --> Check
  Check --> Osv["osv.dev"]
  Check --> Exceptions["tools/osv-scanner.toml: reason and end"]
  Pull --> CodeQL["CodeQL, with CODE_SCANNING = true"]
```

```text
.github/dependabot.yml
.github/workflows/supply-chain.yml
tools/check-dependencies.mjs
tools/osv-scanner.toml          # weaknesses accepted for a limited time
```

## Mandatory Agent Rules

1. **Ask Before a New Library:** Agents MUST NOT add a library that no adopted box names without the yes of a person. They MUST name its licence, its last release and what it replaces.
2. **Fix by Updating:** A finding MUST be closed by an update of the library that brings the weak one along. An override of a transitive version MUST carry a comment that says when it can go.
3. **People Accept Weaknesses:** Agents MUST NOT add an entry to `osv-scanner.toml`. They MAY propose one with its reason, its issue and its end.
4. **Pin What Runs:** An action MUST be named by its commit with the version as a comment. A tool that a workflow downloads MUST be compared with its SHA-256.
5. **Keep the Waiting Time:** `cooldown` in `dependabot.yml` MUST stay. Only an update that closes a weakness MAY come at once.
6. **Install What Is Written Down:** Pipelines MUST use `npm ci`, and versions in `pom.xml` MUST NOT be ranges, `LATEST` or snapshots.
7. **Read Major Updates:** Agents MUST read the notes of a major version before they propose its merge, and MUST name what changes for this project. TypeScript follows Angular, and the Java of the base image follows `java.version`, so Dependabot leaves both alone.

## DO and DON'T Examples

### DO: Accept With a Reason and an End

```toml
[[IgnoredVulns]]
id = "GHSA-xxxx-xxxx-xxxx"
ignoreUntil = 2027-01-31
reason = "SHOP-42: only reached by the build, the fix comes with Angular 23"
```

### DON'T: Run What May Change Tomorrow

```yaml
- uses: some-team/some-action@main # VIOLATION: its owner can change it at any time
- run: npm install                 # VIOLATION: may write a new package-lock.json
```
