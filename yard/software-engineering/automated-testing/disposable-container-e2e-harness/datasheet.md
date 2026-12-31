---
id: concept-disposable-container-e2e-harness
type: concept
status: active
version: "1.0.0"
scope: "{e2e,src/e2e,.github/workflows}/**"
summary: >-
  Runs parallel black-box end-to-end lifecycle scenarios inside disposable
  non-root Linux Docker containers (docker run --rm) with zero host residue.
tags:
  - testing
  - e2e
  - docker
  - linux
  - parallel
  - headless
category: e2e-container-testing
parameters:
  default-concurrency:
    type: integer
    default: 4
    description: "Default number of disposable scenario containers executed concurrently."
when_to_use:
  - "CLI compilers, multi-repository Git tools, and MCP servers requiring clean-room POSIX black-box verification independent of the host OS"
  - "Systems supporting both zero-cost air-gapped deterministic journeys and opt-in headless coding-agent benchmark runs"
when_not_to_use:
  - "Pure in-memory domain functions already covered in milliseconds by concept-node-native-testing"
cost:
  complexity: 2
  setup_effort: 2
  operational_overhead: 2
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-safe-execution-and-boundaries
    - concept-node-native-testing
  conflicts_with: []
---

# Disposable Linux/Docker Headless End-to-End Test Harness

This product box governs clean-room black-box E2E testing using a single prebuilt non-root Linux container image and a bounded-concurrency host orchestrator spawning throwaway `docker run --rm --init` containers per scenario. It includes a shell-free starter runner ([files/docker-e2e-runner.template.ts](./files/docker-e2e-runner.template.ts)) and follows [Closed-World Yard Signage, Price-Tag, and Datasheet Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Eliminates host OS differences (Windows vs. macOS vs. Linux), `~/.gitconfig` leakage, and TCP port collisions across parallel runs | Requires a local or CI Docker daemon (`docker build` + `docker run`) |
| `--network none` deterministic mode guarantees zero external network flake and zero LLM token spend | Slower than in-process `node:test` suites; best scheduled daily + `workflow_dispatch` rather than blocking every spec edit |
| Same container fixtures double as reproducible sandboxes for opt-in live-agent benchmark studies | Container stdout must separate structured JSON scenario reports from diagnostic stderr logs |

## Structural Datasheet

```mermaid
flowchart LR
  Runner["Host Orchestrator (execFile docker)"] --> Build["Prebuilt Slim Linux Image (Non-Root USER node)"]
  Build -- "docker run --rm --init --network none" --> W1["Scenario Container 1 (/tmp Sandbox + Loopback 127.0.0.1)"]
  Build -- "docker run --rm --init --network none" --> W2["Scenario Container N (/tmp Sandbox + Loopback 127.0.0.1)"]
  W1 --> Report["Structured JSON Scenario Report"]
  W2 --> Report
```

```text
.dockerignore                        # Excludes node_modules/, .git/, dist/ from build context
e2e/
  Dockerfile                         # Slim Linux base + git + npm ci + build + non-root USER
  container-worker.mjs               # In-container scenario dispatcher emitting JSON report
  scenarios/*.mjs                    # Self-contained lifecycle scenario suites
src/e2e/
  docker-orchestrator.ts             # Bounded-concurrency shell-free docker run --rm pool
```

## Mandatory Agent Rules

1. **Always Use Disposable Non-Root Containers (`--rm --init`):** Every E2E scenario execution MUST pass `--rm` and `--init` to `docker run` and execute as a non-root user inside an isolated temporary directory (`/tmp/...`) so crashed or completed runs leave zero zombie processes, containers, or host files.
2. **Spawn Docker Without Shell Interpolation:** Host orchestrators MUST invoke `docker` via `execFile("docker", args)` (never `exec` or `shell: true`) in compliance with `concept-safe-execution-and-boundaries`.
3. **Default to Air-Gapped Deterministic Mode (`--network none`):** Standard automated E2E runs MUST disable external container networking (`--network none`), relying exclusively on container-internal loopback (`127.0.0.1` with ephemeral port `0`) and local bare Git remotes. Outbound networking and API key passthrough MUST require an explicit opt-in flag (such as `--mode live-agent`).
4. **Avoid Host Port Publishing Collisions:** Parallel scenario containers MUST NOT publish fixed `-p hostPort:containerPort` bindings onto the host; services tested by the scenario MUST bind to `127.0.0.1:0` inside their own container namespace.

## DO and DON'T Examples

### DO: Shell-Free Air-Gapped Ephemeral Container Execution

```typescript
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export async function runIsolatedScenarioContainer(
  imageTag: string,
  scenarioId: string,
): Promise<string> {
  const { stdout } = await execFileAsync("docker", [
    "run",
    "--rm",
    "--init",
    "--network",
    "none",
    imageTag,
    "--scenario",
    scenarioId,
  ]);
  return stdout;
}
```

### DON'T: Shell Interpolation, Fixed Host Ports, or Persistent Named Containers

```typescript
// DON'T: Fixed -p 3333:3333 breaks parallel execution; missing --rm leaks containers; shell string risks injection
// exec(`docker run --name e2e-test -p 3333:3333 ${imageTag} ${scenarioId}`);
```
