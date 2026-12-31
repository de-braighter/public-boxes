---
id: brochure-agent-security-boundaries
type: brochure
status: active
item_id: concept-agent-security-boundaries
tagline: "Defense-in-depth trust boundaries that keep AI coding agents and MCP servers locked down."
headline: "Prevent prompt-injection side effects, write-capable MCP leaks, and unsafe agent plugins."
summary: "Human product brochure for concept-agent-security-boundaries covering read-only MCP enforcement, dry-run skill gates, and CI runner hygiene."
target_audience:
  - "CISOs & AppSec Leaders"
  - "AI Platform Architects"
  - "DevSecOps Engineers"
highlights:
  - "Verifies all advisor MCP endpoints remain strictly read-only with zero subprocess spawning"
  - "Enforces mandatory --dry-run confirmation gates on every state-mutating agent skill"
  - "Scans .mcp.json, Codex TOML, and GitHub workflows for shell wrappers and persisted credentials"
tags:
  - brochure
  - ai-engineering
  - security
  - mcp
---

# AI Agent Security and Trust Boundaries — Product Showcase

## Executive Pitch

Autonomous coding agents read untrusted issue descriptions, pull-request comments, and third-party payloads while holding shell and repository access. `concept-agent-security-boundaries` establishes hard, CI-verified trust boundaries between untrusted context, read-only MCP knowledge servers, and state-mutating procedural skills so a single prompt-injection attempt never escalates into silent code execution or credential exfiltration.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **MCP Tool Surface** | Unchecked MCP tools mix database/file writes with lookup queries | Static scanner enforces `readOnlyHint: true`, banning `fs.write*` and `child_process` in MCP servers |
| **Mutating Agent Skills** | Agents execute destructive Git or API mutations immediately | Mandatory `--dry-run` preview and explicit confirmation gate before any side effect |
| **Client & CI Configs** | Shell wrappers (`sh -c`) and persisted `GITHUB_TOKEN` credentials in runners | Automated hygiene checks across `.mcp.json`, `.codex/config.toml`, and `persist-credentials: false` |

## What Is Inside the Box

- **Normative Security Datasheet (`datasheet.md`):** Actionable RFC 2119 trust-boundary rules for MCP servers, skills, and untrusted external text.
- **Automated Yardmaster Scanners:** Activates read-only MCP boundary inspection, mutating-skill confirmation-gate checks, MCP client config scanning, and GitHub Actions checkout credential verification.

## Adoption Impact

- **Eliminates Silent Agent Escalation:** Blocks entire classes of indirect prompt-injection attacks before code reaches production.
- **Enterprise Audit Confidence:** Gives security review boards deterministic proof that AI integrations operate under least-privilege guarantees.
