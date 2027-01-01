---
id: concept-node-postgres-operational-store
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{db,src}/**"
summary: >-
  Node.js PostgreSQL operational store using node-postgres over a peer-authenticated
  Unix socket, password-free connection URLs, versioned SQL migrations, and
  ports with file-adapter defaults.
tags:
  - software-engineering
  - data-persistence
  - database
  - postgres
  - typescript
category: data-persistence
when_to_use:
  - "TypeScript Node.js services persisting operational facts (events, queues, run history) in PostgreSQL on the same host"
  - "Teams that must keep database credentials out of files, environment variables, and CI secrets"
when_not_to_use:
  - "Governance decisions that require pull-request review, CODEOWNERS approval, and Git history"
  - "Remote managed databases that require TLS password or certificate authentication"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 2
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages:
    - pg
    - "@types/pg"
  min_team_size: 1
  requires:
    - concept-expand-contract-migrations
  conflicts_with: []
---

# Node.js PostgreSQL Operational Store With Peer Authentication

Operational facts such as funnel events, work queues, and deployment history outgrow flat files once dashboards query them on every request. This Product Box connects TypeScript Node.js services to a co-located PostgreSQL instance through `node-postgres` over a peer-authenticated Unix socket, so no database password exists anywhere. It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Peer authentication over the local socket removes every stored database password | The database must run on the same host as the service |
| Ports with file-adapter defaults keep tests and workstations free of a database | Each port needs a conformance suite run against every adapter |
| Versioned SQL migrations with checksums detect edited history before it reaches production | Migration files stay forward-only; mistakes are fixed by new migrations |

## Structural Datasheet

```mermaid
flowchart LR
  Domain["Domain Code (ports only)"] --> Port["Store Port Interface"]
  Port --> FileAdapter["File Adapter (default, no database)"]
  Port --> PgAdapter["node-postgres Adapter (Unix socket, peer auth)"]
  Migrate["Migration Unit (migration role, SET ROLE owner)"] --> Database["PostgreSQL Database"]
  PgAdapter --> Database
```

## Mandatory Agent Rules

1. **Never Store a Database Password:** Services MUST connect through the Unix socket with peer authentication (`postgresql:///<database>?host=/var/run/postgresql`) and MUST reject any connection URL carrying a password at startup.
2. **Keep SQL Behind Ports With a File-Adapter Default:** Domain code MUST depend only on store ports. The file adapter MUST stay the default when no connection URL is configured.
3. **Separate Runtime and Migration Roles:** The runtime role MUST hold data privileges only, while migrations MUST run under a dedicated login role that switches to a non-login owner role with `SET ROLE`.
4. **Apply Versioned Migrations Under an Advisory Lock:** Migrators MUST record each migration with its checksum, apply pending files in order inside bounded transactions, refuse to run when an applied file changed, and tolerate applied versions unknown to an older release so rollbacks keep working.
5. **Use Parameterized Queries Only:** Adapters MUST pass every dynamic value as a bind parameter (`$1`) and MUST NOT build SQL text from input.

## DO and DON'T Examples

### DO: Connect Password-Free Over the Peer-Authenticated Socket

```ts
import pg from "pg";

const pool = new pg.Pool({
  connectionString: "postgresql:///specyard?host=/var/run/postgresql",
  application_name: "specyard-central",
  statement_timeout: 5000,
});
await pool.query("INSERT INTO funnel_events (tool_name) VALUES ($1)", [toolName]);
```

### DON'T: Interpolate Input Into SQL Text

```ts
// Prohibited: string interpolation enables SQL injection.
await pool.query(`DELETE FROM funnel_events WHERE customer_id = '${customerId}'`);
```
