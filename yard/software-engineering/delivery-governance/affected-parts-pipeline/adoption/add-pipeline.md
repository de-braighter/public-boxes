---
description: "Adds the pipeline for the affected parts to a GitHub repository and makes its gate the required check of main."
---

# Adding the Pipeline for the Affected Parts

The steps assume `backend/` with a Maven wrapper and `frontend/` with the scripts `verify` and `e2e`. Remove the job `browser`, also from `needs` of `gate`, when there are no browser tests yet.

1. Copy `files/tools/` to the root of the repository and `files/verify.workflow.yml` to `.github/workflows/verify.yml`. Then write the Node.js version to `.node-version`.
2. List in `tools/parts.json` each folder that a part reads. Try it on a branch: `node tools/affected-parts.mjs "$(git merge-base origin/main HEAD)"`.
3. Open a pull request. It touches the workflow, so it builds everything.
4. Ask an administrator to require the check `gate` for `main`, and to remove the checks it replaces.
5. Change one line in a document and open a second pull request. Only `scope` and `gate` may run.

The jobs run on `ubuntu-latest`. For runners of your own, set the repository variable `RUNS_ON`. They need Docker for the tests of the backend.

The workflow `yardmaster` of `concept-github-squash-delivery` checks the title and the body of a pull request and may stay beside this one.
