---
id: shop-security-boundaries
type: shop
status: active
sector: software-engineering
scope: "{src,tests,yard/**/scripts}/**"
summary: >-
  Governs safe subprocess execution, dynamic-eval bans, TLS certificate
  integrity, filesystem path containment, and HTTPS lockfile supply chains.
when_to_visit: >-
  Before spawning child processes, resolving filesystem paths from manifests or
  inputs, making network calls, or auditing dependency lockfiles.
when_not_to_visit: >-
  For frontmatter schema syntax (schema-validation), identifier naming style
  (code-readability), or pull-request trailer rules (delivery-governance).
tags:
  - shop
  - security
  - safe-execution
  - path-traversal
  - supply-chain
---

# Security Boundaries Specialist Shop (`software-engineering/security-boundaries`)

Welcome to the cross-language specialist shop for **Safe Execution and Trust Boundaries**. Because AI agents frequently interact with CLIs, filesystem paths, and external packages, every software repository in a SpecYard workbench adopts the mandatory safe-execution baseline in this shop.

## Advisor Triage Questions

1. **Are you invoking an external CLI (`git`, `gh`, `node`)?** Always pass an explicit argument array to `execFile` or `spawn` with no shell interpreter (`shell: false` default) so untrusted strings cannot inject shell metacharacters.
2. **Are you resolving a relative path from `specyard.yaml`, MCP input, or a Product Box?** Verify containment inside the intended root directory via `resolveContainedPath` before reading or writing.
3. **Does the repository use libraries of others?** Adopt `concept-supply-chain-checks` for Maven and npm on GitHub: small updates each week, and a daily comparison with known weaknesses.
