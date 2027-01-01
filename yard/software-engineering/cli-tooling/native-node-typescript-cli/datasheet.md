---
id: concept-native-node-typescript-cli
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "src/cli/**"
summary: >-
  Zero-build Node >= 22.18 TypeScript CLI pattern using rewriteRelativeImportExtensions,
  pinned .node-version, thin argv adapters, and UTF-8 file-safe cross-shell payload I/O.
tags:
  - software-engineering
  - cli
  - typescript
  - nodejs
  - cross-shell
category: cli-execution
when_to_use:
  - "TypeScript developer, compiler, validator, or automation CLIs running on Node.js >= 22.18 / 24.x"
  - "Cross-platform tools invoked from both Windows PowerShell and POSIX Bash/Zsh by humans and AI agents"
when_not_to_use:
  - "Legacy Node.js < 22.18 runtimes lacking stable native TypeScript type-stripping"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-strict-modular-typescript
    - concept-safe-execution-and-boundaries
  conflicts_with: []
---

# Zero-Build Native Node TypeScript CLI and File-Safe Cross-Shell I/O

This product box packages SpecYard's zero-dependency Node.js (`>= 22.18` / `24.x`) TypeScript CLI recipe: direct `node src/cli/index.ts` execution in development and CI, seamless `dist/` binary compilation via `rewriteRelativeImportExtensions: true`, and UTF-8 file payload staging (`files/file-safe-payload.ts`) immune to PowerShell and Bash backtick corruption. It follows [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Zero external CLI framework or TypeScript loader packages (`tsx`, `ts-node`, `esbuild` eliminated) | Requires Node.js `>= 22.18.0` and TypeScript `>= 5.7` (`rewriteRelativeImportExtensions`) |
| Identical `.ts` relative imports run directly via `node` and compile cleanly to `.js` in `dist/` | Prohibits non-erasable TypeScript runtime syntax (`enum`, parameter properties, `namespace`) |
| UTF-8 `--*-file` flags preserve backticks, quotes, and `$variables` verbatim across PowerShell and Bash | Callers write multiline payloads to scratch/temp files instead of inline double-quoted shell strings |

## Structural Datasheet

```mermaid
flowchart LR
  Entry["src/cli/index.ts (#!/usr/bin/env node)"] -- "Direct Type-Stripping" --> Node22["Node >= 22.18 (.node-version)"]
  Entry -- "tsc rewriteRelativeImportExtensions" --> Dist["dist/cli/index.js (package.json bin)"]
  FileArg["--*-file UTF-8 Payload"] --> PayloadUtil["files/file-safe-payload.ts"]
  Entry -- "Pure Calls" --> Core["src/core/**"]
```

## Mandatory Agent Rules

1. **Pin Node `>= 22.18` in Both `.node-version` and `package.json`:** Repositories MUST commit a root `.node-version` (`>= 22.18`) and `"engines": { "node": ">=22.18.0" }` so local shells and CI runners match native type-stripping support.
2. **Enable `rewriteRelativeImportExtensions: true`:** Repositories MUST configure `tsconfig.json` with `"module": "NodeNext"`, `"moduleResolution": "NodeNext"`, and `"rewriteRelativeImportExtensions": true`, and write explicit `.ts` extensions on relative imports.
3. **Never Add Third-Party TypeScript Runtime Loaders:** Scripts MUST invoke `node src/cli/index.ts` directly in `package.json` and MUST NOT add `tsx`, `ts-node`, or `babel-node`.
4. **Accept `--*-file` Flags for Multiline Payloads:** Any CLI flag accepting Markdown, commit/PR bodies, or structured prose MUST offer a `--<flag>-file <utf8-path>` counterpart and stage outbound subprocess files inside `fs.mkdtemp(path.join(os.tmpdir(), ...))` cleaned up in `finally`.
5. **Keep `src/cli/**` Thin With Deterministic Exit Codes:** CLI entrypoints MUST delegate domain work to `src/core/**`, write actionable failure summaries to `stderr`, and exit with code `1` on validation or operational errors.

## DO and DON'T Examples

### DO: Native `node src/cli/index.ts` + UTF-8 File Payload Staging

```ts
// package.json: "validate": "node src/cli/index.ts validate"
await withTemporaryUtf8File("pr-body.md", renderedMarkdownBody, async (bodyFilePath) => {
  await execFileAsync("gh", ["pr", "create", "--body-file", bodyFilePath]);
});
```

### DON'T: Use `tsx` Loaders or Inline Multiline Shell Interpolation

```ts
// Prohibited: external tsx loader and backtick-corrupting inline --body string
// package.json: "validate": "tsx src/cli/index.ts validate"
await execFileAsync("gh", ["pr", "create", "--body", markdownWithBackticks]);
```
