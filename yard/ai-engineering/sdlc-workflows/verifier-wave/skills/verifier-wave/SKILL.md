---
name: verifier-wave
description: >-
  Dispatches the four read-only verifier gates (build-test, reviewer,
  architecture, quality) in parallel against a branch diff and aggregates a
  consolidated PASS or BLOCK verdict. Use before opening or merging a PR; not
  for writing implementation code.
---

# Parallel Pre-PR Verifier Wave

Runs a parallel, read-only four-gate review wave over `git diff <base>...<branch>` and aggregates the gate JSON results deterministically.

## Prerequisites

- Active Git repository with a non-empty diff between `<base>` (default `origin/main`) and `<branch>` (default `HEAD`).
- Read-only verifier rubrics (`verifier-build-test`, `verifier-reviewer`, `verifier-architecture`, `verifier-quality`) installed in the active harness agent directory.

## Steps

1. Resolve target repository path, `<base>`, and `<branch>`, confirming `git diff --name-only <base>...<branch>` is non-empty.
2. Dispatch all four read-only subagent rubrics **in parallel**, passing `{ repo, base, branch }` so each returns its JSON gate verdict (`gate`, `status`, `findings`).
3. Write the JSON array of gate results to a temporary UTF-8 file and aggregate the wave verdict deterministically with [aggregate-verdicts.mjs](./scripts/aggregate-verdicts.mjs):
   ```bash
   node ./scripts/aggregate-verdicts.mjs --input "<verdicts.json>" --repo "<repo>" --branch "<branch>"
   ```

## Verification

- Confirm the aggregated JSON/Markdown output lists all four gates (`build-test`, `reviewer`, `architecture`, `quality`) and reports `VERDICT: PASS` (with zero `BLOCK` findings) before opening or merging the pull request.
