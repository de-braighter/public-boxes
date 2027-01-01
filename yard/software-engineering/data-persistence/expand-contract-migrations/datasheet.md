---
id: concept-expand-contract-migrations
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{db,migrations,sql,src}/**"
summary: >-
  Zero-downtime forward-only SQL migration discipline enforcing expand-and-contract
  rollouts, lock timeouts, non-blocking index creation, and bounded transactions.
tags:
  - software-engineering
  - data-persistence
  - database
  - migrations
  - sql
category: data-persistence
when_to_use:
  - "Relational SQL databases (PostgreSQL, MySQL, SQL Server) deployed continuously behind rolling or blue-green service instances"
  - "Teams preventing table-lock outages and backwards-incompatible column renames or drops"
when_not_to_use:
  - "Stateless services with zero persistent relational schema"
cost:
  complexity: 2
  setup_effort: 1
  operational_overhead: 2
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
    - python
    - go
    - dotnet
    - rust
    - java
  allowed_packages: []
  min_team_size: 1
  requires: []
  conflicts_with: []
---

# Zero-Downtime Expand-and-Contract SQL Migrations

Naive AI-generated database migrations (`ALTER TABLE users RENAME COLUMN name TO full_name` or unguarded `ADD COLUMN ... NOT NULL` / blocking `CREATE INDEX`) acquire exclusive table locks or crash currently running `N-1` application pods during rolling deployments. This Product Box enforces the three-phase **Expand -> Backfill/Dual-Write -> Contract** pattern with explicit `lock_timeout` protection (`files/migration-expand-contract.template.sql`). It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Eliminates table-lock downtime and rolling-deploy crashes between `vOld` and `vNew` pods | Renaming or removing a column spans two separate deployments (`Expand` then `Contract`) |
| Explicit `lock_timeout` fails fast instead of queuing production queries behind blocked DDL | Requires automated retry or low-traffic scheduling if lock acquisition times out |
| Parameterized queries and bounded transactions prevent SQL injection and connection-pool exhaustion | Batched background backfills require idempotent cursor progress tracking |

## Structural Datasheet

```mermaid
flowchart LR
  Expand["Release 1 (Expand): Add Nullable Column / CONCURRENTLY Index"] --> Dual["Release 2 (Migrate): Dual-Write + Batched Backfill + Read Switch"]
  Dual --> Contract["Release 3 (Contract): Drop Unused Legacy Column / Constraint"]
```

## Mandatory Agent Rules

1. **Follow Expand-and-Contract Across Rolling Releases:** Migrations MUST NOT rename, drop, or tighten a column type in the same deployment that updates application code; add nullable/additive structures first (`Expand`), dual-write and backfill (`Migrate`), and drop legacy columns only after zero live instances read them (`Contract`).
2. **Guard Every DDL Migration With Explicit Lock and Statement Timeouts:** Migrations MUST set `lock_timeout` (for example `2s`) and `statement_timeout` at the start of every DDL script so blocked locks abort cleanly instead of stalling active production traffic.
3. **Create Indexes and Constraints Without Blocking Reads/Writes:** Migrations SHOULD use `CREATE INDEX CONCURRENTLY` (PostgreSQL) or online DDL equivalents, and validate `NOT VALID` foreign-key/check constraints in a separate step.
4. **Never Interpolate Dynamic Values Into SQL Strings:** Queries MUST use parameterized bind placeholders exclusively (`$1`, `?`) and MUST NOT hold open database transactions across external HTTP or RPC network calls.

## DO and DON'T Examples

### DO: Set Lock Timeouts and Apply Additive Expand DDL

```sql
SET LOCAL lock_timeout = '2s';
SET LOCAL statement_timeout = '15s';
ALTER TABLE customer_orders ADD COLUMN IF NOT EXISTS currency_code VARCHAR(3);
```

### DON'T: Rename Columns In-Place or Hold Transactions Open Across Network I/O

```sql
-- Prohibited: breaks running N-1 service pods immediately during rolling deploy!
ALTER TABLE customer_orders RENAME COLUMN amount TO total_amount;
```
