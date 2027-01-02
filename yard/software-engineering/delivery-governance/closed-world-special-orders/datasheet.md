---
id: concept-closed-world-special-orders
type: concept
status: active
version: "1.0.2"
releases:
  - version: "1.0.2"
    from_version: "1.0.1"
    policy: optional
    tier: no-op
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "yard/**"
summary: >-
  Governed self-service workflow and companion skill for submitting status: draft
  special-order Product Box proposals when closed-world catalog gaps arise.
tags:
  - software-engineering
  - delivery-governance
  - special-order
  - closed-world
  - skill
category: delivery-governance
when_to_use:
  - "Closed-world workbenches where missing patterns or unauthorized packages require structured status: draft proposals"
  - "Central and local Yards standardizing how teams request new architectures, concepts, or dependency authorizations"
when_not_to_use:
  - "Ad-hoc scratch repositories operating outside closed-world governance"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
    - python
    - go
    - dotnet
    - rust
    - java
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-portable-agent-skills
    - concept-product-brochure-and-showroom
  conflicts_with: []
---

# Closed-World Special-Order Proposals and Draft Product Box Submission

This Product Box turns SpecYard's `on_missing_concept: escalate-to-human` stop gate into a frictionless self-service feedback loop. Instead of stalling or sneaking unapproved patterns into production code, teams run the bundled four-tier companion skill `specyard-special-order` to scaffold a schema-valid `status: draft` Product Box (`datasheet.md` + `brochure.md`) ready for Yardmaster pull-request review. It complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Converts missing-concept blockers into reviewable, AST-valid `status: draft` pull requests in seconds | Requires human Yardmaster sign-off (`status: draft -> active`) before production adoption |
| Automatically scaffolds both the normative AI `datasheet.md` and human `brochure.md` | Proposals targeting a new specialist shop must also justify shop naming and boundaries |
| Enforces composite `<sector>/<shop>` naming laws and `--dry-run` previews upfront | Adds a lightweight governance step compared to ungoverned `npm install` improvisation |

## Structural Datasheet

```mermaid
flowchart LR
  Gap["Closed-World Gap (Missing Concept or Package)"] --> Skill["specyard-special-order (--dry-run -> --confirm)"]
  Skill --> DraftBox["yard/{sector}/{shop}/{item}/ (status: draft datasheet.md + brochure.md)"]
  DraftBox --> Review["Blueprint-Phase PR -> Human Sign-Off (status: active)"]
```

## Mandatory Agent Rules

1. **STOP on Uncataloged Concepts or Packages:** When a task requires an architecture, pattern, or dependency absent from the offered Yard catalog, agents MUST stop immediately and MUST NOT improvise production code or edit `package.json`.
2. **Delegate Proposal Scaffolding Locally or Submit Remotely via `propose_product_box`:** In local Yard clones, agents MUST execute the bundled `specyard-special-order` companion skill (`--dry-run` -> `--confirm`); in remote repositories connected over HTTP MCP, agents MUST submit complete `status: draft` Product Boxes (`datasheet.md`, `brochure.md`, `files/**`, `skills/**`) via MCP `propose_product_box` starting with `dry_run: true` before `dry_run: false`.
3. **Keep Special Orders in `status: draft` Until Approved:** Every special-order `datasheet.md` and `brochure.md` MUST start at `status: draft` and MUST NOT be added to a repository's `adopted` receipt until a human reviewer approves and activates the Product Box.
4. **Eliminate All Placeholders Before Opening the Proposal PR:** Proposals MUST populate concrete `Pros`/`Cons`, RFC 2119 rules, `DO`/`DON'T` examples, and `Before and After` impact with zero `TBD` or `TODO` tokens.

## DO and DON'T Examples

### DO: Preview and Scaffold a `status: draft` Special Order via `specyard-special-order`

```bash
node .agents/skills/specyard-special-order/scripts/run-specyard-special-order.mjs \
  --dry-run \
  --yard-dir "./yard" \
  --sector "software-engineering" \
  --shop "api-design" \
  --slug "webhook-hmac-verification" \
  --type "concept" \
  --title "Webhook HMAC Signature Verification" \
  --rationale "Prevents replay and forged webhook events across inbound partner endpoints."
```

### DON'T: Install Unapproved Dependencies or Activate Your Own Special Order

```yaml
# Prohibited: bypassing closed-world review by marking an unreviewed special order active!
status: active
constraints:
  allowed_packages:
    - unreviewed-third-party-sdk
```
