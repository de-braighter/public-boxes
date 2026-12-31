---
id: brochure-offsite-object-storage-backups
type: brochure
status: active
item_id: concept-offsite-object-storage-backups
tagline: "Backups that survive the server they protect."
headline: "Move PostgreSQL dumps off the host without letting the host delete them."
summary: "Human product brochure for concept-offsite-object-storage-backups covering read-only dump roles, write-scoped Swift credentials, server-side expiry, and verified uploads."
target_audience:
  - "Site Reliability Engineers"
  - "Platform Engineers"
  - "Engineering Leads Responsible for Data"
highlights:
  - "Read-only dump role with pg_read_all_data and BYPASSRLS instead of a superuser"
  - "Server-side expiry keeps retention working without any delete permission on the host"
  - "SHA-256 read-back verifies every off-site copy before the job passes"
tags:
  - brochure
  - software-engineering
  - data-persistence
  - backup
  - object-storage
---

# Off-Site PostgreSQL Backups to Swift Object Storage — Product Showcase

## Executive Pitch

Many teams discover during an incident that their only backup sat on the disk that just failed. `concept-offsite-object-storage-backups` gives agents and engineers a small, verifiable pattern: dump with a read-only role, upload to object storage with server-side expiry, and prove each copy by reading it back.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Failure Domain** | Dumps share the host and disk with the database | Copies live in a separate object store |
| **Host Compromise** | A compromised host can delete every backup | The host credential cannot delete backup objects |
| **Evidence** | Backups are assumed to work | Each upload is read back and compared by SHA-256 |

## What Is Inside the Box

- **Normative Backup Datasheet (`datasheet.md`):** Dump-role, credential, expiry, and verification rules with DO and DON'T examples.

## Adoption Impact

- **Recoverable After Host Loss:** A lost VM no longer means lost data.
- **Smaller Blast Radius:** A breached host cannot erase its own backups.
