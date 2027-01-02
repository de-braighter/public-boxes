---
id: concept-declarative-application-pages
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
scope: "**/ui.yaml"
summary: >-
  Pages of a Declarative Hexagon application that follow from openapi.yaml and
  weave.yaml, with only the differences in ui.yaml: names, lists, sections,
  words for values, number format, badges, a start page, and a look.
tags:
  - software-engineering
  - frontend-architecture
  - declarative-hexagon
  - user-interface
  - openapi
category: frontend-architecture
when_to_use:
  - "Declarative Hexagon applications and packages whose people list, read, create, and change items and run their actions"
  - "Back-office pages that need clear names, a start page, and a look, but no free layout"
when_not_to_use:
  - "Public marketing sites, games, editors, and canvases that need a layout of their own"
  - "Applications without a contract that Declarative Hexagon runs"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 3
constraints:
  allowed_stacks:
    - typescript-node
    - java
  allowed_packages: []
  min_team_size: 1
  requires:
    - arch-declarative-hexagon-weave
  conflicts_with: []
---

# Declarative Application Pages (`ui.yaml`)

A Declarative Hexagon application has a page before anybody writes one: the contract gives its lists, forms, fields, and limits, and `weave.yaml` gives its actions. `ui.yaml` holds only what differs from that page. This Product Box says how an agent shapes such a page without frontend code. It ships a small application in `files/` and complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| A page for every resource without a line of frontend code | No free layout: an application that needs one brings a folder `page/` and maintains it |
| A name that the contract does not know is reported before the start | The words, badges, and conditions come from a closed vocabulary |
| The same `ui.yaml` serves the plain page and the page of a host that runs the package | A host may draw with its own components, so a style sheet for the plain page does not reach all of them |

## Structural Datasheet

```mermaid
flowchart LR
  Contract["openapi.yaml (resources, fields, limits)"] --> View["View of the application (/ui/app.json)"]
  Weave["weave.yaml (states, actions)"] --> View
  Differences["ui.yaml (differences only)"] --> View
  View --> Plain["Plain page of Declarative Hexagon"]
  View --> Host["Page of a host of packages"]
```

`weave.yaml` names the file by `ui: ui.yaml`. The wish decides the entry:

| Wish | Entry in `ui.yaml` | Condition |
| :--- | :--- | :--- |
| Name a page, one item, a field, or an action | `title`, `item`, `label` | The contract knows the resource, field, or action |
| Choose the columns of a list | `list` | Properties of the item |
| Group the fields of an item | `sections` | A field that no section names follows after them |
| Choose an item of another resource by its name | `from`, `show` | The property holds the id of that item |
| Give the values of a choice other words | `values` | The property is an `enum`; Declarative Hexagon 0.2.2 or later |
| Group digits and show decimal places | `decimals` | The property is a number; Declarative Hexagon 0.2.2 or later |
| Mark a value with a badge | `tones` | `neutral`, `info`, `success`, `warning`, or `danger` |
| Show a field only for some choices | `when` | Another field of the item is an `enum` |
| Ask before an action runs | `confirm` | The action is declared in `weave.yaml` |
| Open on an overview | `start` | A count needs the header `X-Total-Count` in the contract |
| Leave a page out of the menu | `menu: false` | It protects nothing |
| Write the page's own words in another language | `language`, `words` | `Yes` and `No` stand in quotes |
| Give colours and a logo | `look` | A style sheet and an SVG, PNG, or WebP file beside `ui.yaml` |
| Add a page of help | `texts` | A Markdown file with headings, points, and paragraphs |

| Box File | Content |
| :--- | :--- |
| `files/openapi.yaml` | The contract of a repair shop with customers and repairs |
| `files/weave.yaml` | Its state and one action |
| `files/ui.yaml` | The differences of its page |

## Mandatory Agent Rules

1. **Let the Contract Speak First:** An agent MUST start the application without a `ui.yaml` and look at the page before it writes one. A missing field, limit, search, or action MUST be added to `openapi.yaml` or `weave.yaml`, never imitated in the page.
2. **Write Differences Only:** `ui.yaml` MUST NOT repeat what the page shows anyway. An entry that changes nothing MUST be removed.
3. **Name Things for the People Who Use Them:** Every page, item, field, and action that a person sees MUST carry the word of their trade. A value of a choice that is no such word, such as `PICKUP`, MUST get words under `values`. The value in the contract MUST NOT be renamed for the sake of the page.
4. **Never Show an Id:** A property that holds the id of another item MUST name `from` and `show`, if the contract offers a list of that resource.
5. **Protect in the Contract:** `menu: false`, `when`, and `confirm` change only what a page shows. Who may do what MUST be declared by roles in `openapi.yaml`, and what is allowed MUST be decided by rules.
6. **Check Before Handing Over:** An agent MUST run `npx @de-braighter/hexagon-start --weave weave.yaml --check` after each change of `ui.yaml`, and MUST NOT hand over a page that it reports.
7. **Keep the Look Readable:** A text MUST have a contrast of at least 4.5 to its ground, and a badge MUST NOT be the only sign of a state. `concept-wcag-accessible-design-system` governs style sheets.
8. **Leave the Vocabulary on Purpose:** A folder `page/` or an own element under `parts` MAY be written only for a wish that no entry of the table covers. The pull request MUST name that wish.

## DO and DON'T Examples

### DO: Name What People See, and Keep the Values of the Contract

```yaml
pages:
  /repairs:
    title: Repairs
    item: Repair
    list: [title, customerId, price, status]
    fields:
      customerId: { label: Customer, from: /customers, show: name }
      price: { label: Price in CHF, decimals: 2 }
      status: { values: { OPEN: Open, DONE: Done }, tones: { OPEN: info, DONE: success } }
    actions:
      finish: { label: Finish, confirm: "Is this repair done?" }
```

### DON'T: Repeat Defaults, Show Ids, or Protect by Hiding

```yaml
pages:
  /repairs:
    fields:
      title: { label: Title }            # VIOLATION: the page says so anyway
      customerId: { label: Customer id } # VIOLATION: a person reads an id
  /salaries: { menu: false }             # VIOLATION: hidden, but open to everybody
```
