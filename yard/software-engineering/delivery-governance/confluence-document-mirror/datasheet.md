---
id: concept-confluence-document-mirror
type: concept
status: active
version: "1.0.0"
scope: "docs/**/*.md"
summary: >-
  Markdown in GitHub is the only source of the documentation: a workflow mirrors
  it to Confluence Cloud, and names each page that someone changed there.
tags:
  - software-engineering
  - delivery
  - documentation
  - confluence
  - markdown
category: documentation-publishing
adoption:
  tier: ai-guided
  guide: adoption/connect-confluence.md
  why_not_deterministic: "An administrator of Confluence creates the service account, the space and its permissions."
when_to_use:
  - "Teams that write in GitHub while others read in Confluence Cloud"
  - "Repositories whose documentation must match the code of the main branch"
when_not_to_use:
  - "Teams that write together in Confluence (the mirror goes one way only)"
  - "Meeting notes and drafts that no pull request will ever review"
cost:
  complexity: 1
  setup_effort: 2
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks: []
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-ai-first-markdown
  provides:
    - documentation-publishing
  requires_capabilities: []
  conflicts_with: []
---

# Confluence as a Mirror of the Documentation

This product box keeps the documentation beside the code and shows it in Confluence Cloud to those who read there. The open-source converter md2conf (MIT) creates one page per Markdown file, with diagrams and links between the pages. A change by hand is never overwritten in silence. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Table of Contents

- [Trade-Off Summary](#trade-off-summary)
- [Structural Datasheet](#structural-datasheet)
- [Mandatory Agent Rules](#mandatory-agent-rules)
- [DO and DON'T Examples](#do-and-dont-examples)

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Documentation is reviewed in the same pull request as the code | People without GitHub access can comment only |
| Each page leads to its file, and its version to the commit | Page titles must be unique in the space |
| A page changed by hand stops the run and is named | Someone must carry that change to GitHub |
| Mermaid diagrams become images without an app in Confluence | The converter image is large, about 4 GB unpacked |

## Structural Datasheet

```mermaid
flowchart LR
  Pull["pull request"] --> Check["check: converts all files, no connection"]
  Merge["merge to main"] --> Publish["publish: updates the pages"]
  Daily["every day"] --> Publish
  Publish --> Pages["pages below one root page"]
  Pages -- "changed by hand" --> Report["the run fails and names the page"]
```

```text
docs/README.md                                # the parent of the pages in docs/
docs/specs/README.md                          # a folder with a README becomes a page with children
tools/mirror-documents.mjs                    # check, publish, overwrite
.github/workflows/mirror-documents.yml
```

## Mandatory Agent Rules

1. **One Source:** Documentation MUST be changed in `docs/` through a pull request. Agents MUST NOT write to a mirrored page, by any tool.
2. **One Title per File:** Each file MUST have one `#` heading, and no two files MUST share it. It becomes the title of the page.
3. **Rename With Care:** A new heading creates a new page, and comments stay on the old one. Agents MUST say so in the pull request when they change a `#` heading.
4. **Links Stay Inside:** A relative link MUST lead to a file below `docs/`. A link to code MUST use its full GitHub address.
5. **Carry Hand Changes Over:** When a run names a changed page, its change MUST first come to GitHub, or a person MUST decide to drop it. Only then MAY someone run the workflow with `overwrite`.
6. **People Archive:** The run names pages without a file. Agents MUST NOT delete or archive pages.
7. **Nothing Secret:** `docs/` MUST NOT hold what a reader of the Confluence space may not see.
8. **Protect the Token:** The token MUST belong to a service account that can write to this space only, and MUST lie in the secrets of GitHub. The converter image MUST stay pinned by its digest.

## DO and DON'T Examples

### DO: Link to a Document Relatively and to Code Fully

```markdown
See [the voucher](specs/SHOP-123-voucher-code.md) and
[the contract](https://github.com/acme/shop/blob/main/api/openapi.yaml).
```

### DON'T: Leave the Folder or Overwrite Blindly

```markdown
See [the contract](../api/openapi.yaml).
```

```bash
node tools/mirror-documents.mjs overwrite   # VIOLATION before the hand change is in GitHub
```
