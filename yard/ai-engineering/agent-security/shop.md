---
id: shop-agent-security
type: shop
status: active
sector: ai-engineering
scope: "{src/mcp,yard/**/skills,.github/workflows}/**"
summary: >-
  Governs AI agent trust boundaries: indirect prompt-injection defense,
  read-only MCP advisors, dry-run skill gates, and least-privilege agent configs.
when_to_visit: >-
  Before exposing MCP tools, authoring state-mutating agent skills, parsing
  untrusted external text/PRs, or configuring agent plugins and CI runners.
when_not_to_visit: >-
  For general language subprocess/TLS/lockfile rules (security-boundaries) or
  non-security skill documentation structure (agent-skills).
tags:
  - shop
  - ai-engineering
  - agent-security
  - prompt-injection
  - mcp
---

# Agent Security Specialist Shop (`ai-engineering/agent-security`)

Welcome to the specialist shop for **AI & Agent Trust Boundaries**. While `software-engineering/security-boundaries` hardens general application code, this shop protects autonomous and human-paired AI agents against confused-deputy prompt injection, silent MCP tool mutations, blind skill side effects, and credential exposure in MCP configs or CI runners.

## Advisor Triage Questions

1. **Can an agent trigger this capability autonomously while reading context?** If yes (like an MCP advisor tool), it MUST be strictly read-only (`readOnlyHint: true`, zero filesystem writes or subprocesses).
2. **Does this workflow mutate Git, GitHub, files, or external services?** Package it as an explicit skill with a deterministic `--dry-run` preflight and a mandatory human `## Confirmation Gate`.
