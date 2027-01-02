---
id: concept-product-box-authoring
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "yard/**"
summary: "How a Product Box of the central yard is cut, marked private or public, versioned and proven, with a check that refuses changed content under an old version."
tags:
  - "platform-engineering"
  - "specyard"
  - "catalog"
  - "authoring"
category: catalog-authoring
when_to_use:
  - "Adding, changing or retiring a Product Box, a shop sign or a bundle in the central yard"
  - "Deciding whether a rule belongs into a box, a repository's own instructions or a design note"
when_not_to_use:
  - "Proposing a box from another repository (concept-closed-world-special-orders)"
  - "Writing a skill without a box (concept-portable-agent-skills)"
cost:
  complexity: 2
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - "typescript-node"
  allowed_packages: []
  min_team_size: 1
  requires:
    - "concept-product-brochure-and-showroom"
    - "concept-ai-first-markdown"
  provides: []
  conflicts_with: []
---

# Product Box Authoring

This product box turns an experience into a box that another project can trust: one decision per box, a stated audience, a version that always means the same content, and starters that ran. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| A receipt such as `concept-x@1.2.0` always names the same content | A small correction of a starter needs a version and a release entry |
| Nothing private leaves the yard by accident | Each box needs a decision about its audience |
| A starter that ran saves each project the same search | The proof costs more time than the text |

## Structural Datasheet

```mermaid
flowchart LR
  Need["A rule that several projects need"] --> Cut{"One decision?"}
  Cut -- "no" --> Split["Split it, join by capability"]
  Cut -- "yes" --> Audience{"Names a product, host or customer of ours?"}
  Audience -- "yes" --> Private["Private: the yard of the project that needs it"]
  Audience -- "no" --> Public["Public: public_boxes"]
  Private --> Proof["Run each starter"]
  Public --> Proof
  Proof --> Version["Version, releases, receipts"]
```

```text
yard/<sector>/<shop>/<box>/
  datasheet.md      # rules for agents
  brochure.md       # value for people
  files/            # starters that a project copies
  checks/           # scripts that run in each project that adopts the box
  skills/           # workflows with more than a few steps
  adoption/         # the way into an existing project
yard/catalog.yaml   # public_boxes, internal_word_hashes, bundles
```

## Mandatory Agent Rules

1. **Look Before You Build:** Agents MUST search the catalog first, and MUST extend a box that already holds the decision. A new box MUST hold one decision that a project can take or leave.
2. **Keep the Source of Truth:** A box MUST NOT copy a document that lives and changes elsewhere. It MUST state the few rules that bind and MUST name the repository and path that hold the rest.
3. **Decide the Audience:** A box that names a product, a host, a repository or a customer of the organization MUST stay private. It MUST lie in the yard of a repository of that organization and MUST NOT lie in this one; only a box about SpecYard itself stays here. It MUST NOT stand in `public_boxes`. A neutral box MUST be listed there. A public box MUST NOT need a private one.
4. **Name the Widest Stack:** `allowed_stacks` MUST name the most general stack that the rules fit, and MUST stay empty for rules without a language. A prerequisite that differs per stack MUST be a capability.
5. **Run Every Starter:** Each file under `files/` and `checks/` MUST have run before the box is merged, against the real tool and not a copy of it. A script of its own MUST have a test in `tests/`. The design note or the pull request MUST say what was not tried.
6. **New Content, New Version:** A change of `datasheet.md`, `files/`, `checks/` or `skills/` MUST raise `version` and MUST add an entry to `releases`. Agents MUST run `node files/check-box-versions.mjs origin/main` from this box, and MUST raise the receipts and bundles that name the old version.
7. **State the Limits:** A datasheet MUST NOT promise what nobody tried. Words such as proven, tested or safe MUST refer to a run that the design note names.

## DO and DON'T Examples

### DO: Raise the Version With the Content

```yaml
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
```

### DON'T: Change a Starter in Silence

```text
yard/.../files/verify.workflow.yml   # changed
yard/.../datasheet.md                # VIOLATION: still version 1.2.0, so two projects hold two contents under one name
```
