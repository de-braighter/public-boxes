---
description: "Adds a table from issue to test result for each release to a repository, new or existing."
---

# Adding the Test Evidence

1. Copy `files/tools/` to the root of the repository, and `files/evidence.workflow.yml` to `.github/workflows/evidence.yml`.
2. Add `files/backend/surefire-names.xml` to `backend/pom.xml`. Without it, the report holds the names of methods.
3. Add `evidence/` and `frontend/reports/` to `.gitignore`.
4. Set `status: done` in one specification whose tests name its criteria, and create a tag such as `v1.4.0`.
5. Open the files of the run and read `test-evidence.md`. The revision must be the one on the released image: `docker image inspect` shows it as `org.opencontainers.image.revision`.

On your computer: `./mvnw --batch-mode clean verify`, then `node tools/write-test-evidence.mjs "$(git rev-parse HEAD)" backend/target/surefire-reports`. Without `clean`, old reports count too.

## Keep It Long Enough

Ask who audits you how long evidence must last. The workflow keeps it for 90 days. For longer, let a step copy it to a storage that nobody can change afterwards, such as a bucket with a lock. Do not commit it: a file in Git can be changed by anyone who may merge.

## A Project That Exists

1. Begin with the next issue. Do not write specifications for old features only to fill the table.
2. For old features with a duty to prove, write one specification per feature and name the criteria in the tests that exist.
3. Skipped tests count as not proven. Repair or delete them first.
