---
id: brochure-confluence-document-mirror
type: brochure
status: active
item_id: concept-confluence-document-mirror
tagline: "Write once in GitHub, read in Confluence."
headline: "Documentation that matches the code, where everyone looks for it."
summary: "Human product brochure for concept-confluence-document-mirror: a workflow that mirrors Markdown files to Confluence Cloud and reports changes made there."
target_audience:
  - "Teams With Confluence Cloud"
  - "Product Owners and Support"
  - "Tech Leads"
highlights:
  - "Every merge updates the pages"
  - "Each page leads to its file in GitHub"
  - "A change made in Confluence is reported, not lost"
tags:
  - brochure
  - software-engineering
  - documentation
  - confluence
---

# Confluence as a Mirror of the Documentation — Product Showcase

## Executive Pitch

Developers write in GitHub, everyone else reads in Confluence, and soon the two say different things. This box makes one of them the source. Whoever merges a change to the documentation has already published it. Those who read in Confluence stay there, with diagrams, links and comments.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Currency** | Someone copies the text over, sometimes | Each merge updates the pages |
| **Review** | Pages change without a trace to the code | The text is reviewed with the code |
| **Changes in Confluence** | Overwritten or forgotten | The daily run names the page |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** where they write, how links and titles must look.
- **Script (`files/tools/mirror-documents.mjs`):** tries every document before the merge and publishes after it.
- **Workflow (`files/mirror-documents.workflow.yml`):** on pull requests, on `main` and once a day.
- **Guide (`adoption/`):** account, space, permissions and the first run.

## Adoption Impact

- **Built on open source:** md2conf converts the files. There is no app to buy in Confluence.
- **State of the proof:** tried against a small stand-in for Confluence, not yet against a real site. Start with an empty space.
