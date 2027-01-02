---
name: specyard-istqb-test-strategy
description: >-
  Analyzes a concrete project and generates or validates an English ISTQB Test
  Strategy free of placeholders. Use when creating or auditing a project Test
  Strategy; not for Test Manuals or merging PRs.
---

# SpecYard ISTQB Project Test Strategy Generator

Analyzes a concrete repository (`specyard.yaml`, `package.json`, `briefs/`, `tests/`, `e2e/`, and `.github/workflows/`) to synthesize and validate a placeholder-free English **ISTQB Test Strategy** (`docs/testing/test-strategy.md`).

## Prerequisites

- Target project directory with Node.js `>= 22.18`.

## Steps

1. Run [generate-test-strategy.mjs](./scripts/generate-test-strategy.mjs) in `--dry-run` mode first to inspect the discovered `projectProfile` and `stakeholderQuestions` without writing files:
   ```bash
   node ./scripts/generate-test-strategy.mjs --dry-run --project-dir "." --output-dir "docs/testing"
   ```
2. If `stakeholderQuestions` surfaces unresolved critical business risks or target environments, clarify them with the user and pass `--critical-risks "<summary>"`.
3. Once confirmed, run [generate-test-strategy.mjs](./scripts/generate-test-strategy.mjs) with `--confirm` to write `docs/testing/test-strategy.md`.

## Confirmation Gate

- Never pass `--confirm` until `--dry-run` has succeeded and any open product risk appetite questions have been reviewed with the user.

## Verification

- Confirm JSON output reports `"ok": true` and `"mode": "confirmed"`, and run `npx @de-braighter/specyard validate` to verify all six ISTQB H2 sections and zero placeholders.
