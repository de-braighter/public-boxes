---
id: concept-flyway-safe-migrations
type: concept
status: active
version: "1.0.0"
scope: "backend/src/main/resources/db/migration/**"
summary: >-
  Flyway migrations for PostgreSQL that are checked before the merge: none is
  changed afterwards, none blocks a table, and none waits behind a lock.
tags:
  - software-engineering
  - data-persistence
  - database
  - migrations
  - flyway
  - postgresql
category: data-persistence
adoption:
  tier: ai-guided
  guide: adoption/add-migration-checks.md
  why_not_deterministic: "A service with a grown schema must first agree which state is its first migration."
when_to_use:
  - "Spring Boot services with PostgreSQL that release while people work with them"
  - "Teams that found out in production that a migration locks a table"
when_not_to_use:
  - "Other databases than PostgreSQL (Squawk knows PostgreSQL only)"
  - "Services without a database of their own"
cost:
  complexity: 2
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - java-spring
  allowed_packages:
    - org.flywaydb:flyway-database-postgresql
    - org.springframework.boot:spring-boot-starter-flyway
    - squawk-cli
  min_team_size: 1
  requires:
    - concept-expand-contract-migrations
  provides:
    - migration-checks
  requires_capabilities:
    - test-levels
  conflicts_with: []
---

# Flyway Migrations That Block Nobody

This product box makes [Expand-and-Contract SQL Migrations](../expand-contract-migrations/datasheet.md) checkable for Spring Boot. A script reads the new migrations of a pull request, and [Squawk](https://squawkhq.com) names each statement that blocks a table or breaks the running release. A test proves that a migration gives up instead of holding up every query. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| A blocking statement is found in review, with the better statement beside it | A renamed column takes three releases |
| Two pull requests with the same version cannot both merge unseen | The second one must rename its file |
| A release gives up after two seconds on a table in use | A busy table may need another try |

## Structural Datasheet

```mermaid
flowchart LR
  Pull["pull request"] --> Script["tools/check-migrations.mjs"]
  Script --> History["Git: nothing changed, new version is the highest"]
  Script --> Squawk["Squawk: no blocking or breaking statement"]
  Build["mvn verify"] --> Locked["LockedTableTest: gives up on a table in use, no broken index"]
```

```text
tools/check-migrations.mjs
tools/squawk.toml                                   # version of PostgreSQL and the rules left out
backend/src/main/resources/application.yaml         # with flyway.yaml of this box
backend/src/main/resources/db/callback/afterConnect.sql  # how long a migration waits for a table
backend/src/main/resources/db/migration/
  V1__create_product.sql
  V2__index_product_title.sql                       # an index that is built while people write
backend/src/test/java/example/shop/migration/LockedTableTest.java
```

## Mandatory Agent Rules

1. **Never Change What Is on `main`:** A migration on `main` MUST NOT be edited, renamed or deleted. A mistake is repaired by a new migration.
2. **Check Before the Pull Request:** Agents MUST run `node tools/check-migrations.mjs origin/main` after they add a migration.
3. **Follow the Finding:** Agents MUST write the statement that Squawk proposes. They MUST NOT add a rule to `excluded_rules` or a comment `squawk-ignore` without the yes of a person.
4. **Contract Late:** Removing a column or table MUST be a pull request of its own, after a release that no longer reads it. Its `squawk-ignore` comment MUST name that release.
5. **One Statement for a Concurrent Index:** A migration with `concurrently` MUST hold no other statement, because Flyway runs it without a transaction.
6. **Clean Up a Broken Index:** When such a migration breaks off, a person MUST run `drop index concurrently` on the broken index and `flyway repair` before the next try. Agents MUST NOT do this in production.
7. **Fill in Small Steps:** An `update` of a whole large table MUST NOT be a migration. The application MUST fill such a column in batches.
8. **Keep the Limits:** `afterConnect.sql` and `transactional-lock: false` MUST stay, and `LockedTableTest` MUST run in the normal build.

## DO and DON'T Examples

### DO: Add, and Check in a Second Step

```sql
-- V7__add_product_stock.sql
alter table product add column stock bigint;
alter table product add constraint product_stock_known check (stock is not null) not valid;
```

```sql
-- V8__validate_product_stock.sql, once the application has filled the column
alter table product validate constraint product_stock_known;
```

### DON'T: Break the Running Release or Block Writers

```sql
alter table product rename column title to name;   -- VIOLATION: the running release still reads "title"
create index product_title on product (title);     -- VIOLATION: nobody can write until it is built
```
