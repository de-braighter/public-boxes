---
description: "Initial 0-to-latest adoption playbook for migrating repetitive if-throw blocks to @de-braighter/sdk throwWhen and throwUnless."
---

# Adopting `concept-declarative-guard-clauses` (`@de-braighter/sdk`)

Follow these three steps to adopt `@de-braighter/sdk` declarative guard clauses cleanly in an existing or greenfield TypeScript repository:

## 1. Authorize and Install `@de-braighter/sdk`

Add `concept-declarative-guard-clauses@1.1.0` to your repository's `adopted` receipt in `specyard.yaml`, then install the zero-dependency package from the verified public GitHub Release tarball (zero registry tokens required in CI, Docker builds, or pull-GitOps VMs) or from GitHub Packages:

```bash
npm install https://github.com/de-braighter/sdk/releases/download/v0.1.0/de-braighter-sdk-0.1.0.tgz
```

## 2. Scan and Classify `if-throw` Candidates in `--dry-run` Mode

Save `adoption/scan-if-throw-candidates.mjs` from `get_adoption_kit` to a temporary scratch path and scan your `src/` tree without modifying any files:

```bash
node scan-if-throw-candidates.mjs --dir ./src --dry-run
```

- **`throwUnless` (Positive Narrowing Guard):** Replace negated nullable checks (`if (!principal) throw new ...`) with `throwUnless(principal, () => new ...)` so TypeScript's `asserts condition` narrows `T | undefined | null` to `T` without `!` casts.
- **`throwWhen` (Boolean Failure Predicate):** Replace boolean failure predicates (`if (delta > maxSkew) throw new ...`) with `throwWhen(predicate, () => new ...)` using a zero-argument factory so zero error allocation happens on the happy path.
- **Keep Multi-Statement Branches Explicit:** Leave `if (...)` blocks intact whenever the failure branch performs logging, metric increments, or cleanup *before* throwing.

## 3. Verify Types, Tests, and Yardmaster Compliance

```bash
npm run build
npm test
npm run validate
```
