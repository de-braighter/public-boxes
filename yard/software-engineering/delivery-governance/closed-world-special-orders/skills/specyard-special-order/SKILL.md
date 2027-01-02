---
name: specyard-special-order
description: >-
  Scaffolds a status: draft Special-Order Product Box (datasheet.md and
  brochure.md) in a Yard shop with dry-run checks. Use when proposing a missing
  closed-world concept or architecture; not for activating or merging PRs.
---

# SpecYard Closed-World Special-Order Scaffolder

Scaffolds a complete `status: draft` Special-Order Product Box (`datasheet.md` + `brochure.md`) inside `yard/<sector>/<shop>/<slug>/` when an AI agent encounters an uncataloged architectural need or dependency in `closed-world` mode.

## Prerequisites

- Node.js `>= 22.18` runtime and an existing specialist shop `yard/<sector>/<shop>/shop.md`.

## Steps

1. Run [run-specyard-special-order.mjs](./scripts/run-specyard-special-order.mjs) in `--dry-run` mode first to validate `<sector>/<shop>` composite naming, path containment, non-collision, and `status: draft` templates without modifying disk:
   ```bash
   node ./scripts/run-specyard-special-order.mjs --dry-run --yard-dir "./yard" --sector "<sector>" --shop "<shop>" --slug "<item-slug>" --type "concept" --title "<title>" --rationale "<demand rationale>"
   ```
2. Review the JSON dry-run output (`itemId`, `targetBoxDir`, `plannedFiles`) with the user.
3. Once confirmed, run [run-specyard-special-order.mjs](./scripts/run-specyard-special-order.mjs) with `--confirm` to write `datasheet.md` and `brochure.md` in `status: draft`, then run `npx @de-braighter/specyard validate`.

## Confirmation Gate

- Never pass `--confirm` until `--dry-run` has succeeded and the user has confirmed the target shop, item slug, and demand rationale. Never mark a special order `status: active` without human Yardmaster review.

## Verification

- Confirm JSON output reports `"ok": true` and `"mode": "confirmed"`, and run `npx @de-braighter/specyard validate` to verify zero AST or brochure findings.
