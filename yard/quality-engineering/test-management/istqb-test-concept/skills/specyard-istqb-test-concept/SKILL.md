---
name: specyard-istqb-test-concept
description: >-
  Analyzes active project briefs and blueprints to generate or validate an
  English ISTQB Test Concept and traceability matrix. Use when authoring a
  project Test Concept; not for Test Strategy policy.
---

# SpecYard ISTQB Project Test Concept Generator

Extracts active project briefs, blueprints, repositories, and test suites to synthesize and validate a concrete English **ISTQB / ISO/IEC/IEEE 29119-3 Test Concept** (`docs/testing/test-concept.md`) linked to `test-strategy.md`.

## Prerequisites

- Existing `<output-dir>/test-strategy.md` generated via `specyard-istqb-test-strategy`.
- Node.js `>= 22.18` runtime.

## Steps

1. Run [generate-test-concept.mjs](./scripts/generate-test-concept.mjs) in `--dry-run` mode first to verify upstream `test-strategy.md` presence and inspect `discoveredBasis` (active briefs, blueprints, and suites):
   ```bash
   node ./scripts/generate-test-concept.mjs --dry-run --project-dir "." --output-dir "docs/testing"
   ```
2. Review the discovered Test Basis and optional `--out-of-scope "<boundaries>"` exclusions with the user.
3. Once confirmed, run [generate-test-concept.mjs](./scripts/generate-test-concept.mjs) with `--confirm` to write `docs/testing/test-concept.md`.

## Confirmation Gate

- Never pass `--confirm` until `--dry-run` has succeeded and upstream `test-strategy.md` is verified.

## Verification

- Confirm JSON output reports `"ok": true` and `"mode": "confirmed"`, and run `npx @de-braighter/specyard validate` to verify all seven ISTQB H2 sections, link integrity, and zero placeholders.
