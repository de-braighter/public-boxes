---
id: brochure-gitops-yard-crm
type: brochure
status: active
item_id: concept-gitops-yard-crm
tagline: "GitOps customer tracking, curated project assortments, Fleet Update Radar, and CODEOWNERS waivers."
headline: "Govern dozens of engineering teams with declarative GitOps customer files and expiring exception leases."
summary: "Human product brochure for concept-gitops-yard-crm covering customer receipt tracking, assortment policies, Fleet Update Radar, and specyard-crm-onboard."
target_audience:
  - "Enterprise Platform & Governance Leads"
  - "CTOs & Engineering Operations"
  - "Security & Architecture Review Boards"
highlights:
  - "Tracks every onboarded customer's active receipts and curated assortment-policy shelves in Git"
  - "Requires CODEOWNERS-locked expiring approval leases (/approvals/**) for mandatory-rule overrides"
  - "Bundles the four-tier specyard-crm-onboard companion skill and Fleet Update Radar reporting"
tags:
  - brochure
  - software-engineering
  - crm
  - gitops
  - governance
---

# GitOps Yard CRM, Assortment Curation, and Override Leases — Product Showcase

## Executive Pitch

Scaling engineering standards across an organization fails at two extremes: rigid mandates with no escape hatch for legitimate legacy constraints, or untracked Slack exceptions that never expire. `concept-gitops-yard-crm` brings pure GitOps discipline to platform governance: every project registers in a two-zone **Yard CRM** repository (`customers/` + `CODEOWNERS`-locked `/approvals/`), receives a tailored shelf assortment at onboarding, and appears on the live **Fleet Update Radar**.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Exception Governance** | Permanent, forgotten waivers granted in chat threads | Time-bounded `expires_on` YAML leases under `/approvals/**` gated by `CODEOWNERS` teams |
| **Catalog Noise** | Every project sees every unrelated shop and experimental item | Onboarding curates project and repo `allowed_*` / `disabled_*` assortment shelves |
| **Fleet Visibility** | Manual repo-by-repo audits during security or major version rollouts | Instant `specyard crm-report` Fleet Update Radar surfacing grace-period and overdue updates |

## What Is Inside the Box

- **Normative CRM Datasheet (`datasheet.md`):** Two-zone repository topology, assortment-narrowing laws, and lease validation contracts.
- **Four-Tier Companion Skill (`specyard-crm-onboard`):** Interactive `--dry-run` -> `--confirm` customer onboarding and assortment curator.

## Adoption Impact

- **Auditable Governance With Zero Databases:** Every onboarding, assortment change, and exception approval is an immutable Git pull request.
- **Proactive Fleet Modernization:** Platform leads spot lagging repositories before grace periods expire.
