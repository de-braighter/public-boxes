---
id: concept-gitops-yard-crm
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "global"
summary: >-
  Governs two-zone GitOps Yard CRM repositories (customers/ assortments &
  receipts + CODEOWNERS-locked approvals/) backed by the specyard-crm-onboard skill.
tags:
  - yard-crm
  - gitops
  - onboarding
  - assortment-policy
  - codeowners
  - skills
category: delivery-governance
when_to_use:
  - "Organizations operating a central SpecYard MCP storefront and tracking registered customer receipts, curated project assortments, and Fleet Update Radar KPIs via GitOps"
  - "Platform governance teams locking mandatory-rule override leases behind dedicated GitHub CODEOWNERS pull-request reviews"
when_not_to_use:
  - "Single-developer local scratch workbenches with no central Yard or multi-team governance requirements"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages:
    - yaml
    - zod
  min_team_size: 1
  requires:
    - concept-portable-agent-skills
  conflicts_with: []
---

# Two-Zone GitOps Yard CRM, Assortment Onboarding, and Override Approvals

This product box governs dedicated GitOps **Yard CRM** (`yard-crm`) repositories tracking registered customer workbenches (`customers/`), onboarding-curated project and repository assortments (`assortment-policy`), central MCP Shop-Funnel analytics (`analytics/shop-funnel.yaml`), and `CODEOWNERS`-gated mandatory-rule override leases (`approvals/`). It follows [Closed-World Yard Signage, Price-Tag, and Datasheet Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Separates routine customer onboarding (`customers/`) from high-privilege mandatory-rule override leases (`approvals/`) via `.github/CODEOWNERS` | Requires opening a GitOps pull request in the CRM repository when onboarding a project or syncing changed receipts |
| Enables server-side shelf filtering in `specyard mcp-http --crm` so projects only see approved sectors, shops, and items | Overdue `expires_on` override leases fail customer CI automatically until renewed or resolved |
| Bundled `specyard-crm-onboard` companion skill eliminates manual YAML formatting and schema drift during customer onboarding | Requires maintaining `@org/team` handles with write/maintain access on the GitOps CRM repository |

## Structural Datasheet

```mermaid
flowchart LR
  Skill["specyard-crm-onboard (--dry-run -> --confirm)"] --> CustomerFile["customers/{customer_id}.yaml (Receipts + Assortment Policy)"]
  GovernanceTeam["Dedicated Governance Team (CODEOWNERS)"] --> ApprovalFile["approvals/{customer_id}/{approval_id}.yaml (Override Leases)"]
  CustomerFile --> CentralMcp["specyard mcp-http --crm (Per-Customer Shelf Filter & Funnel KPIs)"]
  ApprovalFile --> CiCheck["specyard validate / validate-crm"]
```

```text
<yard-crm-repo>/
  crm.yaml                                   # CRM name and governance_teams (@org/team)
  .github/CODEOWNERS                         # Locks /approvals/** to default_approvers
  customers/<customer_id>.yaml               # Onboarded project/repo assortment & adopted receipts
  approvals/<customer_id>/<approval_id>.yaml # CODEOWNERS-gated mandatory-rule override leases
  analytics/shop-funnel.yaml                 # Rolled-up central MCP Shop-Funnel & Bestseller KPIs
```

## Mandatory Agent Rules

1. **Delegate Onboarding & Assortment Updates to `specyard-crm-onboard`:** Agents MUST execute customer onboarding, receipt synchronization, and `assortment-policy` updates through the bundled `specyard-crm-onboard` companion skill (running `--dry-run` first and inspecting the preview before passing `--confirm`) rather than hand-editing `customers/<customer_id>.yaml`.
2. **Preserve Two-Zone `CODEOWNERS` Separation:** `.github/CODEOWNERS` in the Yard CRM repository MUST lock `/approvals/**` to every team listed in `crm.governance_teams.default_approvers`. Agents MUST NOT weaken or remove the `/approvals/**` ownership rule.
3. **Never Self-Approve Mandatory-Rule Override Leases Without Governance Sign-Off:** Any override of an effective `mandatory_purchases` rule (`custom-shop-extends`, `custom-shop-parameter`, or `disabled-mandatory-item`) MUST be proposed as a pull request under `approvals/<customer_id>/<approval_id>.yaml` with `justification` (`>= 20` chars), `compensating_controls`, and optional `expires_on` ISO date (`YYYY-MM-DD`).
4. **Never Widen Central CRM Assortments Locally:** Connected workbenches (`workbench.crm`) MAY mirror or narrow their assortment in `specyard.yaml`, but MUST NOT declare local `allowed_*` entries excluded by `customers/<customer_id>.yaml`.

## DO and DON'T Examples

### DO: Dry-Run Then Confirm Onboarding With Curated Project Assortment via `specyard-crm-onboard`

```bash
node .agents/skills/specyard-crm-onboard/scripts/onboard-customer.mjs \
  --dry-run \
  --crm-dir "../specyard-crm" \
  --customer "checkout-service" \
  --workbench "checkout-service" \
  --owner-team "@de-braighter/pilot" \
  --contact "checkout@example.com" \
  --repo "checkout-api" \
  --stack "typescript-node" \
  --allow-shops "software-engineering/application-architecture,software-engineering/typescript-coding"
```

### DON'T: Hand-Write Unvalidated Customer YAML or Bypass `/approvals/**` `CODEOWNERS`

```yaml
# DON'T: Missing @org/team format, invalid shop coordinates, and unapproved mandatory disablement
customer_id: Checkout_Service
owner_team: "checkout-devs"
assortment:
  allowed_shops: ["typescript"]
```
