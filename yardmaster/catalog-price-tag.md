---
id: rule-catalog-price-tag
type: rule
status: active
scope: "yard/**/*.md"
summary: >-
  Defines the closed-world yard signage contract: self-describing shop.md
  storefronts, YAML price tags, and mandatory four-part technical datasheets.
tags:
  - yard
  - yardmaster
  - shop
  - datasheet
  - mcp
---

# Closed-World Yard Signage, Price-Tag, and Datasheet Rules

Every specialist shop in `yard/` MUST display a standardized storefront sign (`shop.md`), and every architecture (`type: architecture`) or technical concept (`type: concept`) MUST expose a machine-readable **price tag** in YAML frontmatter and an actionable **datasheet** in its Markdown body. All files MUST comply with [AI-First Markdown Authoring Rules](./markdown-authoring.md) and [SpecYard Metamodel](./metamodel.md).

## Table of Contents

- [Two-Level Sector and Shop Naming Laws](#two-level-sector-and-shop-naming-laws)
- [Storefront Signage (`yard/<sector>/<shop>/shop.md`)](#storefront-signage-yardsectorshopshopmd)
- [Customer Consultation Flow](#customer-consultation-flow)
- [Item Price-Tag Frontmatter Schema](#item-price-tag-frontmatter-schema)
- [Stack Families and Capabilities](#stack-families-and-capabilities)
- [Private and Public Boxes](#private-and-public-boxes)
- [Cost Rating Scale](#cost-rating-scale)
- [Mandatory Datasheet Sections](#mandatory-datasheet-sections)
- [Companion-Skill and Box-Contents Contract](#companion-skill-and-box-contents-contract)
- [Product Box Entropy Gate Thresholds](#product-box-entropy-gate-thresholds)
- [Dual-Audience Product Brochure Contract (`brochure.md`)](#dual-audience-product-brochure-contract-brochuremd)

## Two-Level Sector and Shop Naming Laws

Because a SpecYard `yard/` can serve any engineering, writing, operations, or business discipline, shops MUST follow a strict two-level taxonomy and naming discipline enforced by `specyard validate`:

1. **Exact Product Box Depth (`yard/<sector>/<shop>/shop.md` and `yard/<sector>/<shop>/<item-slug>/datasheet.md`):** Every shop MUST reside inside a discipline `<sector>` directory, and every catalog item MUST live inside its own self-contained product box `<item-slug>/datasheet.md` (with human-facing `brochure.md`, optional `files/` starter templates, `skills/<skill-name>/` cross-agent skill packages containing `SKILL.md`, `README.md`, `scripts/`, `references/`, and `evals/`, `adoption/` initial-adoption kits, `migrations/` upgrade kits, and `assets/` subfolders).
2. **Composite Name Requirement (`<qualifier>-<subject>`):** Both `<sector>` and `<shop>` MUST consist of at least two hyphen-separated lowercase words (`/^[a-z0-9]+(?:-[a-z0-9]+)+$/`). Overly broad single words (`coding`, `testing`, `validation`, `architecture`, `security`) MUST NOT be used.
3. **No Metaphors or Flattery Words:** Names MUST NOT contain subjective quality claims such as `craftsmanship`, `clean`, `best`, `practices`, or `excellence`.
4. **No Junk-Drawer Segments:** Names MUST NOT contain catch-all segments: `general`, `common`, `shared`, `misc`, `other`, `utils`, `helpers`, `core`, `basics`, `stuff`, or `default`.

## Storefront Signage (`yard/<sector>/<shop>/shop.md`)

Every specialist shop directory under `yard/<sector>/<shop>/` MUST include a `shop.md` file with `type: shop` declaring:
- `sector` (`MUST`): Matches the parent `<sector>` directory name.
- `when_to_visit` (`MUST`): 1–2 sentences stating which concrete problems belong in this shop.
- `when_not_to_visit` (`MUST`): 1–2 sentences excluding adjacent problems handled by sibling shops (if this cannot be stated clearly, the shop scope is too vague).
- Markdown Body (`SHOULD`): Concise advisor decision questions guiding trade-offs inside the shop.

## Customer Consultation Flow

```mermaid
sequenceDiagram
  participant Agent as "AI Customer"
  participant Map as "AGENTS.md (Yard Map)"
  participant MCP as "SpecYard MCP Server"
  Agent->>MCP: "get_catalog(repo_id, shopping_list)"
  MCP-->>Agent: "Compact Index (Item -> Shop, Total Cost)"
  Agent->>Map: "Verify Shop Scope on Yard Map"
  Agent->>MCP: "enter_shop(shop_id, repo_id) / compare_items(ids)"
  MCP-->>Agent: "Cheapest-first Price Tags, Cost Deltas & Missing Requires"
  Agent->>MCP: "get_datasheet(id) / get_adoption_kit(id, repo_id)"
  MCP-->>Agent: "Normative Datasheet & 0-to-Latest Adoption Kit"
```

## Item Price-Tag Frontmatter Schema

In addition to the base fields in [AI-First Markdown Authoring Rules](./markdown-authoring.md#frontmatter-contract), every `architecture` and `concept` item MUST define:

| Field | Requirement | Type / Format | Purpose |
| :--- | :--- | :--- | :--- |
| `version` | `MUST` | SemVer string (`MAJOR.MINOR.PATCH`, e.g., `1.0.0`) | Tracks item evolution and receipt version alignment |
| `extends` | `MAY` (`custom-shop` only) | `id@MAJOR.MINOR.PATCH` coordinate | Derives a bespoke Custom Shop item from a pinned base Product Box via Last-Write-Wins |
| `parameters` | `MAY` | Map of typed parameter descriptors (`type`, `default`, `description`) | Exposes configurable tuning slots for `repositories[].custom_shop` in `specyard.yaml` |
| `adoption` | `MAY` | Adoption kit descriptor (`tier`: `deterministic` \| `hybrid` \| `ai-guided`, `script`/`guide`) | Delivers assisted `0 -> latest` initial adoption via `get_adoption_kit` |
| `releases` | `MAY` (`MUST` past `1.0.0`) | Ordered list of release steps (`version`, `from_version`, `policy`, `tier`, `script`/`guide`) | Enforces the Three-Tier Customer-First Migration Rule |
| `category` | `MUST` | Kebab-case string | Groups competing options within a specialist shop |
| `when_to_use` | `MUST` | Non-empty list of strings | Scenarios where this item is recommended |
| `when_not_to_use` | `MUST` | Non-empty list of strings | Scenarios where this item is wasteful or prohibited |
| `cost.complexity` | `MUST` | Integer `1`–`5` | Cognitive and structural complexity introduced |
| `cost.setup_effort` | `MUST` | Integer `1`–`5` | Initial implementation and scaffolding effort |
| `cost.operational_overhead` | `MUST` | Integer `1`–`5` | Runtime, deployment, and maintenance burden |
| `cost.token_footprint` | `MUST` | Integer `1`–`5` | Boilerplate and context-window cost for AI agents |
| `constraints.allowed_stacks` | `SHOULD` | List of stack IDs (e.g., `typescript-node`) | Restricts applicability to compatible tech stacks |
| `constraints.allowed_packages` | `MAY` | List of package names (e.g., `zod`, `yaml`) | Authorizes dependencies on `package.json` receipts |
| `constraints.min_team_size` | `MAY` | Positive integer (default `1`) | Prevents enterprise over-engineering in small teams |
| `constraints.requires` | `MAY` | List of yard item `id`s | Declares cross-shop prerequisite accessories; each one MUST support every stack that this item supports |
| `constraints.provides` | `MAY` | List of capability names (e.g., `architecture-tests`) | Offers a capability that other items may require |
| `constraints.requires_capabilities` | `MAY` | List of capability names | Accepts any adopted item that provides the capability on the repository's stack |
| `constraints.conflicts_with` | `MAY` | List of yard item `id`s | Prevents incompatible architecture or concept mixes |
| `replaced_by` | `MAY` | Yard item `id` | Redirects agents away from `status: deprecated` items |

## Stack Families and Capabilities

1. **Name the General Stack:** An item MUST name the most general stack that its rules fit. `java` also covers `java-spring`; `typescript` also covers `typescript-node` and `typescript-angular`.
2. **Neutral Rules:** An item whose rules fit every stack MUST leave `allowed_stacks` empty. A list of five or more stacks counts as language-neutral and also covers `markdown` and the other members of each listed family.
3. **Capability Instead of a Fixed Item:** An item whose prerequisite differs per stack MUST require a capability, not one item. A stack without a provider yields an advisory and does not fail validation.

## Private and Public Boxes

`yard/catalog.yaml` states what a yard offers beyond its boxes: `public_boxes`, `internal_word_hashes` and `bundles`.

1. **Private by Default:** A box is private unless `public_boxes` lists its id. A yard without `catalog.yaml` holds private boxes only.
2. **Public Stands on Public:** A public box MUST NOT require or extend a private box, and another public box MUST provide each capability that it requires.
3. **No Silent Replacement:** A later yard MUST NOT repeat the id of a box of an earlier yard. A replacement on purpose MUST be listed under `workbench.yard.replaced_items` in `specyard.yaml`.
4. **One Yard per Customer:** Private boxes of two customers MUST NOT lie in one yard, since every reader of a yard sees all of it.
5. **Publish Check:** A public package MUST NOT hold a private box. `specyard check-publish` refuses it, and npm runs it before every `npm publish`.
6. **Bundles:** Each yard names its own starter bundles. A bundle MAY name boxes of an earlier yard.
7. **Export:** `specyard export-public-yard <folder>` writes the public boxes only. A public box MUST NOT name a private box or a word whose SHA-256 stands in `internal_word_hashes`. A shop sign MAY lead to a private box in a list item of its own, which the export leaves out.

## Cost Rating Scale

All `cost.*` dimensions MUST use the normalized `1`–`5` scale (`1` = Minimal, `2` = Low, `3` = Moderate, `4` = High, `5` = Very High). When multiple items fit a brief, agents SHOULD select the lowest total cost (`4`–`20`) and MUST justify any higher-cost selection in the governing blueprint.

## Mandatory Datasheet Sections

The Markdown body of every standalone `architecture` or `concept` item MUST include these four sections in order (a Custom Shop item declaring `extends` inherits its base datasheet foundation and MAY include only the override sections it customizes):

1. `## Trade-Off Summary` — Markdown table listing concrete `Pros` and `Cons`.
2. `## Structural Datasheet` — Directory/module layout and a `mermaid` diagram showing boundaries and data flow.
3. `## Mandatory Agent Rules` — Numbered RFC 2119 (`MUST` / `MUST NOT`) implementation invariants.
4. `## DO and DON'T Examples` — Typed code or structure blocks contrasting compliant vs. non-compliant usage.

## Companion-Skill and Box-Contents Contract

1. **Procedural Complexity Rule:** Whenever a Product Box defines a multi-step operational workflow prone to shell interpolation, formatting, or ordering errors (for example, opening phase-isolated pull requests, squash-merging with preflight checks, scaffolding multi-file packages, or onboarding GitOps CRM customer assortments), the Product Box SHOULD bundle a four-tier-verified companion skill under `skills/<skill-name>/` and/or starter modules under `files/`.
2. **Storefront Box-Contents Visibility:** SpecYard MCP storefront tools (`get_catalog`, `enter_shop`, `compare_items`) automatically expose `bundled_skills` and `bundled_files` on every item's price tag so customers and AI advisors can favor tool-assisted boxes over prose-only instructions.
3. **Mandatory Skill Delegation in Datasheets:** When a Product Box bundles one or more companion skills under `skills/<skill-name>/`, its `## Mandatory Agent Rules` section MUST explicitly name each companion skill and instruct agents to execute the governed workflow through that skill (starting with `--dry-run` for state-mutating operations) rather than improvising ad-hoc shell commands.

## Product Box Entropy Gate Thresholds

Every local `status: active` standalone Product Box (`extends` overrides and `status: draft` Special Orders excluded) MUST satisfy five entropy-reduction thresholds enforced by `specyard validate`:

| Threshold Rule | Applicability | Normative Gate (`MUST`) |
| :--- | :--- | :--- |
| `box-entropy-normative-rules` & `box-entropy-rfc2119-keywords` | All `active` boxes | Declare `>= 3` numbered rules in `## Mandatory Agent Rules`, `>= 1` `### DO` / `### DON'T` pair, and explicit uppercase RFC 2119 keywords (`MUST`, `MUST NOT`, `SHOULD`, `SHOULD NOT`, `MAY`) in `100%` of numbered rules |
| `box-entropy-exclusion-density` | All `active` boxes | Achieve exclusion density `rho_rule >= 5.0` per `1,000` datasheet tokens when `D0 < 2`, or `rho_rule >= 4.0` per `1,000` datasheet tokens when `D0 = 2` |
| `box-entropy-honest-token-footprint` | All `active` boxes | Declare `cost.token_footprint` without under-declaring estimated datasheet tokens (`1 <= 800`, `2 <= 1,200`, `3 <= 1,600`, `4 <= 2,200`, `5 > 2,200`) |
| `box-entropy-zero-bit-offload` | All `active` boxes | Reach `D0 >= 1` by bundling starter `files/`, typed `parameters` or `allowed_packages`, executable `scripts/` or `checks/`, or a static scanner |
| `box-entropy-verification-pump` | Role-based | Skill-bundling boxes MUST reach `D0 = 2` and `V_pump = L3` (`evals/`); `mandatory_purchases` and `agent-security` / `security-boundaries` boxes MUST reach `V_pump >= L2`; conceptual boxes MAY remain `L0` without dummy scanners |

## Dual-Audience Product Brochure Contract (`brochure.md`)

1. **Zero-Bloat AI Isolation:** `datasheet.md` serves AI coding agents via MCP (`get_repo_rules`, `get_datasheet`), while sibling `brochure.md` (`type: brochure`, `item_id` matching `datasheet.md`) presents human-facing value storytelling compiled by `specyard brochure` into the interactive and print-ready HTML showroom. `AGENTS.md` and MCP responses MUST NOT include `brochure.md` prose.
2. **Ordered Four-Part Brochure Body:** Every `brochure.md` MUST declare `tagline`, `headline`, `target_audience`, and `highlights` in YAML frontmatter and present `## Executive Pitch`, `## Before and After`, `## What Is Inside the Box`, and `## Adoption Impact` in order with zero `TBD` / `TODO` / `FIXME` placeholders.
