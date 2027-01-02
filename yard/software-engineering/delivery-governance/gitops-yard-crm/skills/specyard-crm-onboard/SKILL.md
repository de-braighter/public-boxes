---
name: specyard-crm-onboard
description: >-
  Onboards or updates a customer project in a GitOps Yard CRM repository with
  validated receipts and curated sector, shop, and item assortments. Use when
  onboarding a customer or updating CRM assortments; not for merging PRs.
---

# SpecYard GitOps CRM Customer and Assortment Onboarding

Registers or updates `customers/<customer_id>.yaml` in a two-zone GitOps **Yard CRM** repository (`crm.yaml` + `.github/CODEOWNERS`), validating `@org/team` handles, `id@version` receipts, and project- or repository-level `assortment-policy` allow/blocklists.

## Prerequisites

- Local checkout of the GitOps Yard CRM repository containing `crm.yaml` and `.github/CODEOWNERS` locking `/approvals/**`.
- Node.js `>= 22.18` runtime.

## Steps

1. Run [onboard-customer.mjs](./scripts/onboard-customer.mjs) in `--dry-run` mode first to verify `CODEOWNERS` `/approvals/**` integrity, `kebab-case` identifiers, `@org/team` ownership, and assortment-receipt consistency without modifying disk:
   ```bash
   node ./scripts/onboard-customer.mjs --dry-run --crm-dir "<crm-dir>" --customer "<customer-id>" --workbench "<workbench-name>" --owner-team "@<org>/<team>" --contact "<url-or-email>" --repo "<repo-id>" --stack "<stack>" --allow-shops "<sector/shop,...>"
   ```
2. Review the JSON dry-run output (`targetFile`, `yamlPreview`) with the user.
3. Once confirmed, run [onboard-customer.mjs](./scripts/onboard-customer.mjs) with `--confirm` to write `customers/<customer_id>.yaml`, then validate and open a GitOps pull request in the CRM repository.

## Confirmation Gate

- Never pass `--confirm` until `--dry-run` has succeeded and the user has confirmed the customer ID, owner team, and assortment allow/blocklists. Never edit `/approvals/**` through this skill.

## Verification

- Confirm JSON output reports `"ok": true` and `"mode": "confirmed"`, and run `npm run validate-crm` (or `npx @de-braighter/specyard validate-crm`) inside the CRM repository to verify zero findings.
