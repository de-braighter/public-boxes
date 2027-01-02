---
id: shop-delivery-governance
type: shop
status: active
sector: software-engineering
summary: >-
  Specialist shop for branch protection, pull-request phase isolation, squash-merge
  provenance trailers, CI pipeline hardening, and cross-agent delivery skills.
when_to_visit: >-
  When configuring Git branch workflows, pull-request templates, commit/PR
  provenance trailers, GitHub Actions CI gates, or PR/merge automation skills.
when_not_to_visit: >-
  For internal application module architecture (`application-architecture`),
  TypeScript syntax conventions (`typescript-coding`), or unit test runners (`automated-testing`).
tags:
  - shop
  - delivery
  - ci
  - pull-requests
  - skills
---

# Delivery Governance and CI Specialist Shop

Welcome to `software-engineering/delivery-governance`. Items in this shop turn SpecYard's phase gates and provenance rules into tamper-proof Git, pull-request, and CI invariants backed by cross-agent automation skills.

## Advisor Decision Questions

1. **Protected Default Branch:** Does the repository protect `main` behind pull requests, required status checks, and linear squash merges?
2. **Auditability & Token Provenance:** Do commits on `main` need clean rationale summaries and machine-parseable `AI-*` / `AI-Agent: none` trailers without manual formatting friction?
3. **Multi-Project GitOps Customer & Assortment Governance:** Does the organization track multiple customer workbenches, curated project/repository assortments, Shop-Funnel KPIs, and `CODEOWNERS`-locked mandatory-rule override approvals in a dedicated GitOps **Yard CRM** (`yard-crm`) repository? Adopt `concept-gitops-yard-crm`.
4. **Closed-World Special-Order Proposals:** When an AI coding agent hits an uncataloged architectural pattern or unauthorized dependency (`on_missing_concept: escalate-to-human`), adopt `concept-closed-world-special-orders` so teams submit structured `status: draft` Product Box proposals (`datasheet.md` + `brochure.md`) via the `specyard-special-order` skill instead of improvising untracked workarounds.
5. **Issues in Jira Cloud:** Does the team track its work in Jira while code and specifications live in GitHub? Adopt `concept-jira-issue-link`: every pull request names its issue, GitHub moves the status, and agents read issues but write only after a yes.
6. **Backend and Frontend in One Repository:** Does every pull request build both sides, or does a skipped check block a merge? Adopt `concept-affected-parts-pipeline` for one GitHub workflow that builds the affected parts and ends in one required check.
7. **Readers in Confluence Cloud:** Does the team write documentation in GitHub while others read in Confluence? Adopt `concept-confluence-document-mirror`: each merge updates the pages, and a page that someone changed there is named, not overwritten.
8. **From the Merge to Production:** Must the same image pass a test environment, wait for a yes and return when it is broken? Adopt `concept-release-environments` for a Spring Boot backend with an Angular page.
9. **Behind by a Version or More:** Does Spring Boot or Angular need the next version? Adopt `concept-version-upgrades`: a tool changes the code step by step, and a weekly check says when support ends.
