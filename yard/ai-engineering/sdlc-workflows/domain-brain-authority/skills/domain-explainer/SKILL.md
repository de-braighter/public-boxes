---
name: domain-explainer
description: >-
  Searches the read-only Domain Brain (context/overview.md, glossary.md, and
  domains/*/dependencies.md) to answer domain and interface questions with
  explicit citations and surface Brain gaps. Use for domain lookups; not for
  editing code or Brain files.
---

# Domain Brain Citation Lookup (`domain-explainer`)

Searches the workspace Domain Brain (`docs/brain/` or `specs/*-brain/`) in read-only mode so every domain term, business rule, and system interface is cited directly from the authority.

## Prerequisites

- Domain Brain directory present at `docs/brain/` (single-repo) or `specs/<project>-brain/` (poly-repo sibling clone).
- Node.js `>= 22.18` (zero external runtime packages).

## Steps

1. Search the Domain Brain for the target term, domain, or interface keyword using [search-domain-brain.mjs](./scripts/search-domain-brain.mjs):
   ```bash
   node ./scripts/search-domain-brain.mjs --dir "<brain-dir>" --query "<keyword>"
   ```
2. Read the matched `context/overview.md`, `glossary.md`, and `domains/<domain>/dependencies.md` sections in full (or dispatch the `domain-explainer` subagent rubric for multi-domain questions).
3. Present every domain assertion with its exact `path#section` citation, and list any uncovered question under **Open Brain Gaps** rather than guessing.

## Verification

- Confirm every domain fact or system interface in the response carries a concrete file path and heading citation from the Domain Brain, and zero files in the Brain directory were modified (`git status --short` clean).
