---
id: brochure-native-node-typescript-cli
type: brochure
status: active
item_id: concept-native-node-typescript-cli
tagline: "Run TypeScript CLIs natively in development and compile cleanly to JavaScript for npm distribution."
headline: "Eliminate tsx/ts-node loaders and shell backtick corruption across Windows, macOS, and Linux."
summary: "Human product brochure for concept-native-node-typescript-cli covering Node >= 22.18 native TypeScript execution, dual-mode imports, and file-safe I/O."
target_audience:
  - "CLI & Developer Tooling Authors"
  - "TypeScript Platform Engineers"
  - "Cross-Platform Automation Teams"
highlights:
  - "Executes src/cli/index.ts directly on Node >= 22.18 without ts-node, tsx, or custom loaders"
  - "Uses rewriteRelativeImportExtensions so the exact same .ts imports compile cleanly via tsc"
  - "Ships a UTF-8 file-safe payload stager that prevents PowerShell and Bash backtick mangling"
tags:
  - brochure
  - software-engineering
  - cli
  - typescript
  - nodejs
---

# Zero-Build Native TypeScript CLI and File-Safe I/O — Product Showcase

## Executive Pitch

Developer CLIs traditionally suffer from two chronic headaches: slow third-party TypeScript runtime loaders (`ts-node` / `tsx`) that break across ESM upgrades, and mangled Markdown backticks or quotes whenever AI agents pass multiline text over PowerShell or Bash command lines. `concept-native-node-typescript-cli` solves both using native Node.js `>= 22.18` type stripping, `rewriteRelativeImportExtensions`, and temporary UTF-8 file payload staging.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Local Dev vs. Prod Build** | Separate dev loaders and brittle `.js`-inside-`.ts` import workarounds | Native `node src/cli/index.ts` in dev + clean `tsc` emit to `dist/cli/index.js` |
| **Cross-Shell Payloads** | PowerShell and Bash strip backticks or split multiline PR bodies | `--body-file` / UTF-8 file staging preserves every backtick and newline intact |
| **Runtime Governance** | Untracked Node version drift across developer laptops and CI | Automated CI check verifies `.node-version`, `engines.node`, and `tsconfig.json` |

## What Is Inside the Box

- **Normative CLI Datasheet (`datasheet.md`):** Dual-execution `tsconfig.json`, `package.json` `bin` wiring, and file-safe argument contracts.
- **Starter Utility (`files/file-safe-payload.starter.mjs`):** Reusable UTF-8 temp-file staging module with guaranteed `finally` cleanup.

## Adoption Impact

- **Zero Build Step During Development:** Edit TypeScript and invoke the CLI immediately with zero watcher lag.
- **100% Shell-Agnostic Reliability:** Identical behavior across Windows PowerShell 5.1, macOS zsh, and Linux CI containers.
