---
id: brochure-product-box-authoring
type: brochure
status: active
item_id: concept-product-box-authoring
tagline: "One name, one content, one decision."
headline: "Build boxes that the next project can trust."
summary: "Human product brochure for concept-product-box-authoring: the cut, audience, version and proof of a Product Box."
target_audience:
  - "Yardmasters"
  - "Agents That Extend the Catalog"
highlights:
  - "A version always means the same content"
  - "Private knowledge stays private without anyone having to remember it"
  - "Every starter ran before a project gets it"
tags:
  - "brochure"
  - "platform-engineering"
  - "specyard"
  - "catalog"
  - "authoring"
---

# Product Box Authoring — Product Showcase

## Executive Pitch

A catalog is worth as much as its weakest box. This box holds what the first sixty taught us: how to cut a box, who may see it, when its version moves, and what must have run before anyone relies on it.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Versions** | A starter changes, and its version does not | A check in the pull request refuses it |
| **Audience** | Somebody remembers what must not be published | A box is private until it is listed |
| **Starters** | Look right in review | Ran once against the real tool |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** seven rules from the cut to the limits.
- **Check (`files/check-box-versions.mjs`):** compares each changed box with the base revision.

## Adoption Impact

- **Runs in this repository:** the check is a step of the workflow `yardmaster`.
- **No new tool:** it needs Node.js and Git.
