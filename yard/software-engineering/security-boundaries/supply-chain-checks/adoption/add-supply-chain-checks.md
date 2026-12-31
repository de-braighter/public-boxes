---
description: "Adds updates, the check for known weaknesses and code scanning to a GitHub repository, new or existing."
---

# Adding the Supply Chain Checks

The starter expects `backend/pom.xml`, `frontend/package-lock.json` or both. Other places go into `LISTS` in `tools/check-dependencies.mjs` and into `dependabot.yml`.

## A New Project

1. Copy `files/tools/` to the root of the repository, `files/dependabot.yml` to `.github/` and `files/supply-chain.workflow.yml` to `.github/workflows/supply-chain.yml`. Write the Node.js version to `.node-version`.
2. Remove from `dependabot.yml` the parts that you do not have, such as `docker`.
3. In the settings of the repository, ask an administrator to turn on Dependabot alerts, Dependabot security updates and secret scanning with push protection.
4. Set the repository variable `CODE_SCANNING` to `true` when the repository is public or has GitHub Code Security.
5. Open a pull request, and then require the check `dependencies` for `main`.

To run the check on your computer, install [OSV-Scanner](https://github.com/google/osv-scanner/releases) and call `node tools/check-dependencies.mjs`.

## A Project That Exists

1. Run the check once and do not require it yet. Update the direct libraries first, because most findings go with them.
2. Agree with the owner which remaining weaknesses are accepted, each with an issue and an end within 90 days.
3. Require the check when it is green. Close old update requests, and let Dependabot start again.
4. Libraries from a private registry need `registries` in `dependabot.yml`. OSV-Scanner does not know weaknesses of your own libraries.

## When the Check Is Red in the Morning

1. Update the library named in the column `PACKAGE`, or the one that brings it along: `mvn dependency:tree` and `npm explain` show the way.
2. Without a fix, ask whether the weak part is reached at all, and let a person decide.
3. The bill of materials of each image says which releases hold the library, when `concept-release-environments` is in use.
