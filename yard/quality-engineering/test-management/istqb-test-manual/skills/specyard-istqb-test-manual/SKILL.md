---
name: specyard-istqb-test-manual
description: >-
  Extracts project scripts and CI gates to generate or validate an operational
  English ISTQB Test Manual and defect triage runbook. Use when authoring a Test
  Manual; not for opening PRs.
---

# SpecYard ISTQB Operational Test Manual Generator

Extracts concrete `package.json` scripts, Node/Docker prerequisites, E2E scenario suites, and `.github/workflows/` pipelines to synthesize and validate an operational English **ISTQB Test Manual** (`docs/testing/test-manual.md`).

## Prerequisites

- Existing `<output-dir>/test-concept.md` generated via `specyard-istqb-test-concept`.
- Node.js `>= 22.18` runtime.

## Steps

1. Run [generate-test-manual.mjs](./scripts/generate-test-manual.mjs) in `--dry-run` mode first to verify upstream `test-concept.md` presence and inspect `discoveredOperations` (scripts, E2E scenarios, and workflows):
   ```bash
   node ./scripts/generate-test-manual.mjs --dry-run --project-dir "." --output-dir "docs/testing"
   ```
2. Review the extracted operational commands and defect triage flow with the user.
3. Once confirmed, run [generate-test-manual.mjs](./scripts/generate-test-manual.mjs) with `--confirm` to write `docs/testing/test-manual.md`.

## Confirmation Gate

- Never pass `--confirm` until `--dry-run` has succeeded and upstream `test-concept.md` is verified.

## Verification

- Confirm JSON output reports `"ok": true` and `"mode": "confirmed"`, and run `npx @de-braighter/specyard validate` to verify all five ISTQB operational H2 sections, relative links, and zero placeholders.
