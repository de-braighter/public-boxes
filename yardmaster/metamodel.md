---
id: rule-metamodel-reference
type: rule
status: active
scope: "{briefs,blueprints,yardmaster,yard}/**/*.md"
summary: >-
  Defines the canonical SpecYard frontmatter metamodel, entity relationships,
  lifecycle status gates, and copy-ready YAML templates for all four zones.
tags:
  - metamodel
  - frontmatter
  - schema
  - yardmaster
---

# SpecYard Metamodel and Frontmatter Templates

Every governed file in a SpecYard workbench represents a typed entity in a single connected graph. AI agents MUST consult this metamodel when interpreting frontmatter relations or authoring new specifications, in compliance with [AI-First Markdown Authoring Rules](./markdown-authoring.md).

## Table of Contents

- [Entity-Relationship Graph](#entity-relationship-graph)
- [Zone and Entity Matrix](#zone-and-entity-matrix)
- [Lifecycle Gates (`status`)](#lifecycle-gates-status)
- [Copy-Ready Frontmatter Templates](#copy-ready-frontmatter-templates)

## Entity-Relationship Graph

```mermaid
classDiagram
  class Workbench {
    +string name
    +string[] disabled_items
  }
  class Repository {
    +string id
    +string path
    +string stack
    +string[] adopted
  }
  class Brief {
    +string id
    +Status status
    +string summary
  }
  class Blueprint {
    +string id
    +Status status
    +string[] implements
    +string[] yard_items
  }
  class Shop {
    +string id
    +Status status
    +string when_to_visit
    +string when_not_to_visit
  }
  class YardItem {
    +string id
    +YardType type
    +Status status
    +string category
    +Cost cost
    +Constraints constraints
  }

  Workbench "1" *-- "1..*" Repository : "manages"
  Blueprint "*" --> "1..*" Brief : "implements"
  Blueprint "*" --> "*" YardItem : "selects via yard_items"
  Repository "*" --> "*" YardItem : "locks via adopted"
  Shop "1" *-- "*" YardItem : "carries in directory"
  YardItem "*" --> "*" YardItem : "extends / requires / conflicts_with"
```

## Zone and Entity Matrix

| Zone Path | Allowed `type` | Outgoing Relation Keys | Purpose |
| :--- | :--- | :--- | :--- |
| `docs/design-notes/DN-*.md` | *(repo Markdown with `description`)* | *(cites catalog items & repos)* | Lightweight architectural & product decision records shipped cohesively in the same PR |
| `briefs/**/*.md` *(legacy optional)* | `brief`, `adr`, `guide` | *(none)* | Optional requirement briefs when `require_active_blueprint: true` |
| `blueprints/**/*.md` *(legacy optional)* | `blueprint` | `implements` -> `brief`, `yard_items` -> `yard` | Optional solution blueprints when `require_active_blueprint: true` |
| `yardmaster/**/*.md` | `rule` | *(none)* | Workspace governance, authoring rules, and inspection policies |
| `yard/<sector>/<shop>/shop.md` | `shop` | *(none)* | Storefront triage sign feeding the Sector Yard Map in `AGENTS.md` |
| `yard/<sector>/<shop>/<item>/datasheet.md` | `architecture`, `concept` | `extends`, `requires`, `conflicts_with`, `replaced_by` -> `yard` | Self-contained Product Box (`datasheet.md`, `brochure.md`, optional `files/`, `skills/`, `agents/`, `checks/`, `adoption/`, `assets/`; `extends` items reside in `yard/<sector>/<custom-shop>/`) |
| `yard/<sector>/<shop>/<item>/brochure.md` | `brochure` | `item_id` -> sibling `datasheet.md` | Human-facing product showcase feeding the Web Initializr & Showroom without entering AI/MCP prompts |

## Lifecycle Gates (`status`)

| `status` | Operational Rule for AI Agents |
| :--- | :--- |
| `draft` | Proposal awaiting human approval. Agents MUST STOP and MUST NOT write production code or adopt `draft` items. |
| `active` | Human-approved and binding. Active blueprints unlock implementation; active yard items may be adopted. |
| `deprecated` | Phased out. Agents MUST NOT select for new blueprints and MUST follow `replaced_by` when present. |

## Copy-Ready Frontmatter Templates

### 1. Requirement Brief (`briefs/<name>.md`)

```yaml
---
id: brief-example-feature
type: brief
status: draft
scope: "src/**"
summary: "One or two sentences stating what requirement this brief defines and when to read it."
tags: [requirements]
---
```

### 2. Solution Blueprint (`blueprints/<nn>-<name>.md`)

```yaml
---
id: bp-example-solution
type: blueprint
status: draft
scope: "src/**"
implements:
  - brief-example-feature
yard_items:
  - arch-shared-core-adapters
summary: "One or two sentences summarizing evaluated options and the chosen technical design."
tags: [blueprint]
---
```

### 3. Specialist Shop Sign (`yard/<sector>/<shop>/shop.md`)

```yaml
---
id: shop-typescript-coding
type: shop
status: active
sector: software-engineering
summary: "One-line description of the specialist domain served by this shop."
when_to_visit: "Concrete problems or needs that belong in this shop."
when_not_to_visit: "Adjacent concerns handled by other shops."
tags: [shop]
---
```
