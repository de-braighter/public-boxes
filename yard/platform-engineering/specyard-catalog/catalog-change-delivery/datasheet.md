---
id: concept-catalog-change-delivery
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
scope: "global"
summary: "What belongs into one pull request of SpecYard, which files are generated, which checks run, and what a merge to main starts by itself."
tags:
  - "platform-engineering"
  - "specyard"
  - "delivery"
  - "rollout"
category: change-delivery
when_to_use:
  - "Any change in the repository of SpecYard: catalog, tool, server, Studio or documents"
when_not_to_use:
  - "Changes in a project that only uses SpecYard"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - "typescript-node"
  allowed_packages: []
  min_team_size: 1
  requires:
    - "concept-github-squash-delivery"
  provides: []
  conflicts_with: []
---

# Catalog Change Delivery

This product box says what happens between an edit in this repository and its effect outside. A merge here is a release: it updates the central server and, for public boxes, the public repository. It builds on [GitHub Squash Delivery](../../../software-engineering/delivery-governance/github-squash-delivery/datasheet.md). It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| One merge brings the rules, the code and the reason into service together | A merge cannot be used as a place to park half a change |
| Nobody copies a public box by hand | A public box is readable by anyone minutes after the merge |
| A change of documents alone restarts nothing | The author must know which folders the server serves |

## Structural Datasheet

```mermaid
flowchart LR
  PR["Pull request: note, box, code, tests"] --> Gate["yardmaster, yardmaster-e2e"]
  Gate --> Merge["Squash merge"]
  Merge --> Main["yardmaster on main"]
  Main --> Rollout["rollout: central server"]
  Main --> Export["propose-public-yard: public boxes"]
```

| Changed path | What follows a merge |
| :--- | :--- |
| `yard/`, `src/`, `yardmaster/` | The central server is rolled out |
| A public box | A pull request in the public repository, which merges itself when green |
| Starters, `examples/` | The example application is built, released and broken again |
| `studios/`, `examples/`, `docs/design-notes/` alone | No rollout |

## Mandatory Agent Rules

1. **One Pull Request:** The design note, the box, the code and the tests of one change MUST ship in one pull request. `docs/design-notes/DN-0001-design-notes-gate.md` says when a note is needed.
2. **Never Edit a Generated File:** Agents MUST NOT edit `AGENTS.md`, `.claude/`, `.agents/`, `.specyard/` or `assets/showroom/*.js` by hand. They MUST change the source and run `npm run compile`, and `npm run build:ui` after a change of browser code, and commit the result.
3. **Check Before the Push:** The type check, `npm run validate` and the tests that the change touches MUST pass. The whole suite runs fastest per file and in parallel, and MUST pass once after the last edit.
4. **Merge Means Release:** Agents MUST treat a merge to `main` as a rollout. They MUST NOT merge a state that must not run, and MUST read the result of `rollout` after the merge.
5. **Public Means Public:** Before a merge that changes a public box, agents MUST run `specyard export-public-yard <new folder>` and read what differs. Text in such a pull request cannot be called back.
6. **One Direction:** The public repository MUST NOT be edited for a change of a box. The box is changed here, and the export carries it over.
7. **Update a Branch by a Merge:** A branch that is behind MUST take `main` by a merge commit, followed by `npm run compile`. Agents MUST NOT force a push.

## DO and DON'T Examples

### DO: Follow a Change to Its End

```bash
npm run compile && npm run validate
node dist/cli/index.js export-public-yard /tmp/public-yard     # a public box changed
gh api "repos/<owner>/specyard/actions/runs?branch=main&per_page=5" \
  --jq '.workflow_runs[] | [.name, .status, .conclusion] | @tsv' # after the merge
```

### DON'T: Repair the Result Instead of the Source

```text
AGENTS.md                         # VIOLATION: the next compile removes the edit
public repository: box edited     # VIOLATION: the next export takes it back
```
