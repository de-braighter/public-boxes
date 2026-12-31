---
description: "Adds the checks for Flyway migrations to a Spring Boot service with PostgreSQL, new or existing."
---

# Adding the Migration Checks

The box builds on `concept-spring-test-levels`, which brings Flyway and `TestDatabase`. Node.js 22 or newer runs the script.

## A Service From the Starter

1. Copy `files/tools/` to the root of the repository and `files/backend/src/` over the backend.
2. Add `files/backend/flyway.yaml` to `application.yaml`.
3. Set `pg_version` in `tools/squawk.toml` to the version of production.
4. Run `node tools/check-migrations.mjs origin/main` and `./mvnw --batch-mode verify`.

The workflow of `concept-affected-parts-pipeline` 1.1.0 runs the script when it finds it. In another pipeline, call it with the head of the base branch and fetch that commit first.

## A Service That Exists

1. The script asks for names like `V7__add_customer_note.sql`. If yours use dots or dates, change `VERSIONED_NAME_REGEX` and `versionOf`. Do not rename migrations that ran.
2. Only new migrations are read for blocking statements. The old ones stay as they are.
3. Look for indexes that broke off earlier with the query in `LockedTableTest`, and rebuild them with `reindex index concurrently`.
4. If migrations run by hand today, let the pipeline run them on a copy of production first, and measure the time.
