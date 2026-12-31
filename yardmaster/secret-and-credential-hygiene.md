---
id: rule-secret-and-credential-hygiene
type: rule
status: active
scope: "**/*"
summary: >-
  Prohibits committing API tokens, private keys, credentials, or TLS
  verification bypasses in any Markdown, config, skill, or code file.
tags:
  - security
  - secrets
  - credentials
  - tls
  - yardmaster
---

# Universal Secret, Credential, and Transport Hygiene Rules

Every file in a SpecYard workbench — including `briefs/`, `blueprints/`, `yardmaster/`, `yard/`, `.mcp.json`, `.codex/config.toml`, skill manuals, GitHub workflows, and source/test code — MUST remain 100% free of credentials and transport-security downgrades.

## Mandatory Hygiene Invariants

1. **Zero Secrets in Specifications, Configs, or Code:** Authors and AI agents MUST NOT place API keys, personal access tokens, OAuth client secrets, bearer headers, database passwords, or PEM private keys anywhere in the repository. Compiled MCP configurations MUST reference runtime environment variables or OS keyring sessions rather than inline secret values.
2. **Redacted Placeholders in Documentation Examples:** Documentation and `DON'T` examples MUST use clearly symbolic angle-bracket placeholders (such as `<redacted-api-token>` or `<env:SERVICE_API_KEY>`) — never realistic-looking sample keys or PEM headers.
3. **Never Disable TLS Certificate Verification:** Environment configurations, workflows, and scripts MUST NOT disable certificate verification. When operating behind enterprise or Windows root CAs, configure Node.js with `--use-system-ca` or `NODE_EXTRA_CA_CERTS` instead.
4. **Zero-Waiver Enforcement:** `specyard validate` scans all text, config, skill, and source files for credential signatures and fails unconditionally without inline ignore comments.

## DO and DON'T Examples

### DO: Environment Indirection and System CA Trust

```json
{
  "mcpServers": {
    "specyard": {
      "command": "node",
      "args": ["dist/cli/index.js", "mcp"]
    }
  }
}
```

### DON'T: Hardcoded Credentials in MCP or Skill Configs

```json
{
  "env": {
    "API_TOKEN": "<redacted-live-credential-never-commit>"
  }
}
```
