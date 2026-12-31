---
name: design-note-draft
description: >-
  Allocates the next sequential DN-NNNN identifier, scaffolds a placeholder-free
  Markdown Design Note, and registers it in DN-0000-index.md with dry-run checks.
  Use when drafting an architectural or contract Design Note; not for opening PRs.
---

# Design Note Scaffolder (`DN-NNNN`)

Allocates the next free `DN-NNNN` identifier under `docs/design-notes/`, writes a structured Design Note Markdown file, and appends its index entry to `DN-0000-index.md`.

## Prerequisites

- Node.js `>= 22.18` (zero external runtime packages).
- Confirmed via `DN-0001` that the change alters module boundaries, public contracts, persisted schemas, or security gates rather than a localized edit.

## Steps

1. Preview the allocated `DN-NNNN` number, target file path, and index table row in `--dry-run` mode:
   ```bash
   node ./scripts/scaffold-design-note.mjs --dry-run --dir docs/design-notes --slug "<kebab-slug>" --title "<Title>" --summary "<1-sentence summary>"
   ```
2. Review the JSON dry-run output (`dnId`, `fileName`, `indexPath`) with the user or against the `designer` rubric.
3. Run [scaffold-design-note.mjs](./scripts/scaffold-design-note.mjs) with `--confirm` (passing `--context`, `--decision`, and `--consequences` or editing the concrete sections immediately afterward so zero `TBD` placeholders remain).

## Confirmation Gate

- Always execute `--dry-run` before `--confirm`, and ask the human engineer to review and approve the architectural decision before treating a new Design Note as adopted direction for broad production refactoring.

## Verification

- Run `node tools/checks/concept-design-notes-workflow/check-design-notes-index.mjs` (or `specyard check`) to confirm valid YAML frontmatter, unique `DN-NNNN` numbering, and `DN-0000-index.md` link parity.
