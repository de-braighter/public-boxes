---
id: brochure-flyway-safe-migrations
type: brochure
status: active
item_id: concept-flyway-safe-migrations
tagline: "Change the database while people work with it."
headline: "The pull request says that a migration would block, not the first customer of the day."
summary: "Human product brochure for concept-flyway-safe-migrations: Flyway migrations for PostgreSQL, checked for locks, breaks and changed history before the merge."
target_audience:
  - "Java & Spring Boot Teams"
  - "Database Owners"
  - "Teams That Release During the Day"
highlights:
  - "Names each blocking statement and shows the one that does not block"
  - "Refuses a migration that was changed after it was merged"
  - "Gives up after two seconds instead of holding up every query"
tags:
  - brochure
  - software-engineering
  - database
  - java
---

# Flyway Migrations That Block Nobody — Product Showcase

## Executive Pitch

A migration that takes a blink on your computer may lock a table with ten million rows for minutes. Everyone who writes then waits. This box reads each new migration before the merge, says which statement blocks, and shows how to write it instead. In production a migration that finds a table in use gives up quickly, and the old release keeps working.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Blocking Statement** | Noticed in production | Named in the pull request |
| **Changed Migration** | The next release does not start | The pull request does not pass |
| **Table in Use** | All queries queue up behind the release | The release gives up after two seconds |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** how a column comes, changes and goes over several releases.
- **Check (`files/tools/`):** one script for your computer and the pipeline. It uses Squawk, a free tool under Apache 2.0 or MIT.
- **Test and settings (`files/backend/`):** the limits for Flyway, and the proof that they hold.

## Adoption Impact

- **PostgreSQL only:** the check knows no other database.
- **Works with the pipeline box:** `concept-affected-parts-pipeline` runs the check on each pull request by itself.
