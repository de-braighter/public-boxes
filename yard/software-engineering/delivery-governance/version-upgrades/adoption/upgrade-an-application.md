---
description: "Brings a Spring Boot or Angular application to a supported version, one step at a time."
---

# Upgrading an Application

## Prepare

1. Copy `files/tools/` to the root of the repository, and `files/support.workflow.yml` to `.github/workflows/support.yml`. Write the Node.js version to `.node-version`.
2. The script expects `backend/pom.xml` with the parent of Spring Boot and `backend/mvnw`, and `frontend/package.json` with an installed `node_modules`. Other folders go into `POM` and `PACKAGE`, and into `run`.
3. Run `node tools/check-support.mjs` to see which version is due first.
4. Without tests, write a few for the most used paths first: `concept-spring-test-levels` and `concept-angular-test-levels` show how.

## Take a Step

1. Create a branch and run `node tools/upgrade.mjs spring` or `node tools/upgrade.mjs angular`.
2. Read the difference and commit it.
3. Run the check that the script names. Repair what is left and commit that separately.
4. Release the step before you take the next one.

## What Is Often Left

| Finding | What helps |
| :--- | :--- |
| `AntPathRequestMatcher` is missing, from Spring Security 7 | Pass the pattern as a text to `requestMatchers` |
| `pom.xml` holds a version such as `4.0.x` | The Maven repository did not answer. Undo, delete `~/.rewrite-cache`, try again |
| A library of others does not know the new version | Look for its next version first. It may decide when you can take the step |
| Angular still tests with Karma | `ng update @angular/cli --name migrate-karma-to-vitest` in a pull request of its own |
| A parent `pom.xml` of your company | Upgrade the parent first, then the applications |

Behind a company proxy, OpenRewrite reads the mirrors from `~/.m2/settings.xml`.
