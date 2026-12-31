---
id: concept-safe-execution-and-boundaries
type: concept
status: active
version: "1.1.0"
releases:
  - version: "1.1.0"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{src,tests,yard/**/scripts}/**"
summary: >-
  Enforces shell-free child-process execution, bans eval/new Function and TLS
  bypasses, enforces root path containment, and verifies HTTPS lockfile URLs.
tags:
  - security
  - safe-execution
  - path-containment
  - tls
  - lockfile
category: security-boundaries
when_to_use:
  - "All application modules, CLI adapters, MCP servers, test suites, and bundled skill scripts in a SpecYard workbench"
  - "Repositories enforcing zero-bypass protection against command injection, path traversal, TLS downgrade, and MITM package fetches"
when_not_to_use:
  - "Pure static prose repositories with zero executable code, scripts, or package lockfiles"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
    - python
    - go
    - dotnet
    - rust
    - java
  allowed_packages: []
  min_team_size: 1
  requires: []
  conflicts_with: []
---

# Safe Subprocess Execution, Path Containment, and Transport Integrity

This mandatory product box eliminates the most dangerous AI-generated code vulnerabilities across application code and bundled skill `scripts/`, pairing with [Universal Secret, Credential, and Transport Hygiene Rules](../../../../yardmaster/secret-and-credential-hygiene.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Argument-array `execFile` makes shell metacharacter injection structurally impossible | Cannot chain commands with `&&` or `\|` in a single string; run steps sequentially in code |
| `resolveContainedPath` blocks `../` escapes out of workbench or Product Box directories | Cross-directory central yard paths must be resolved explicitly through declared `yard.sources` |
| Lockfile `https://` enforcement blocks unencrypted `http://` and `git://` supply-chain fetches | Private registries must serve packages over valid TLS (`--use-system-ca` for enterprise CAs) |

## Structural Datasheet

```mermaid
flowchart LR
  Input["Untrusted Path / CLI Argument / Lockfile"] --> PathCheck["resolveContainedPath(rootDir, relPath)"]
  PathCheck --> ExecFile["execFile(binary, [arg1, arg2]) — No Shell"]
  Input --> LockCheck["Verify package-lock.json resolved https://"]
  ExecFile --> Audit["specyard validate (Zero-Waiver Security Gate)"]
  LockCheck --> Audit
```

## Mandatory Agent Rules

1. **Never Invoke an OS Shell for Subprocesses:** Code and skill scripts MUST use `execFile` or `spawn` with an explicit `string[]` argument vector and MUST NOT call `exec`, `execSync`, or set `shell: true`.
2. **Never Evaluate Dynamic Code Strings:** Code and skill scripts MUST NOT invoke `eval(...)`, `new Function(...)`, or pass code strings to `setTimeout` / `setInterval`.
3. **Never Disable TLS Verification:** Code, tests, workflows, and configs MUST NOT set `rejectUnauthorized` to `false` or set `NODE_TLS_REJECT_UNAUTHORIZED` to zero.
4. **Enforce Root Containment on Resolved Paths:** Relative paths inside a Product Box (`migrations/`, `files/`, `skills/`) or repository boundary MUST be validated with `resolveContainedPath` so `..` segments cannot escape the owning root directory.
5. **Enforce HTTPS Dependency Lockfiles:** Every `resolved` URL inside `package-lock.json` MUST use `https://`; `http://` and `git://` package URLs are prohibited.
6. **Zero Inline Waivers:** Security findings MUST be fixed structurally; inline suppression comments are forbidden, and security scanner unit tests MUST assemble synthetic bad tokens dynamically at runtime.

## DO and DON'T Examples

### DO: Shell-Free `execFile` Argument Vector and Contained Path Resolution

```ts
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolveContainedPath } from "../security/path-containment.ts";

const execFileAsync = promisify(execFile);

export async function readGitFileAtBase(
  workspaceRoot: string,
  baseRef: string,
  candidateRelativePath: string,
): Promise<string> {
  resolveContainedPath(workspaceRoot, candidateRelativePath);
  const { stdout } = await execFileAsync(
    "git",
    ["show", `${baseRef}:${candidateRelativePath}`],
    { cwd: workspaceRoot },
  );
  return stdout;
}
```

### DON'T: Shell String Interpolation or Unchecked Path Traversal

```ts
// Prohibited: shell interpreter allows backtick/semicolon command injection,
// and unchecked "../" escapes the Product Box root.
const unsafeCommand = `git show ${baseRef}:${untrustedInput}`;
```
