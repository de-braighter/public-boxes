---
id: shop-data-persistence
type: shop
status: active
sector: software-engineering
scope: "{src,db,migrations,sql}/**"
summary: >-
  Specialist shop for zero-downtime expand-and-contract SQL schema migrations,
  bounded transactions, PII field redaction, and GDPR data retention.
when_to_visit: >-
  Before authoring database migrations, transaction boundaries, repository/ORM
  queries, or storing, logging, and purging customer PII and regulated records.
when_not_to_visit: >-
  For stateless HTTP route contracts (`api-design`), YAML/frontmatter schema
  parsers (`schema-validation`), or CI container runners (`automated-testing`).
tags:
  - shop
  - software-engineering
  - data-persistence
  - migrations
  - privacy
---

# Data Persistence and Privacy Specialist Shop (`software-engineering/data-persistence`)

Welcome to `software-engineering/data-persistence`. Production databases outlive every application rewrite; schema changes and personal-data flows require strict zero-downtime migration discipline and deterministic PII boundaries.

## Advisor Triage Questions

1. **Does the service evolve relational SQL tables under live production traffic?** Adopt `concept-expand-contract-migrations` for forward-only expand-and-contract migrations, explicit `lock_timeout` / `statement_timeout` guards, and non-blocking index builds.
2. **Does the system store or process personal data (names, emails, addresses, identifiers, IPs)?** Adopt `concept-pii-redaction-and-retention` to classify PII fields, scrub sensitive fields before structured logging or analytics export, and enforce deterministic TTL retention.
3. **Does a TypeScript Node.js service persist operational facts in a PostgreSQL instance on the same host?** Adopt `concept-node-postgres-operational-store` for password-free peer authentication, store ports with file-adapter defaults, and checksummed migrations.
4. **Do database backups live on the same host or disk as the database?** Adopt `concept-offsite-object-storage-backups` for read-only dump roles, write-scoped Swift uploads with server-side expiry, and verified copies.
5. **Does a Spring Boot service change its PostgreSQL schema with Flyway?** Adopt `concept-flyway-safe-migrations` to find blocking statements, changed migrations and double versions before the merge.
