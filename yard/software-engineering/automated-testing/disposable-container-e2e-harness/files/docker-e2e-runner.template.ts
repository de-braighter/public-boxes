import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export interface ContainerScenarioResult {
  readonly scenarioId: string;
  readonly passed: boolean;
  readonly durationMs: number;
  readonly rawStdout: string;
}

export async function runDisposableContainerScenarios(options: {
  readonly imageTag: string;
  readonly scenarioIds: readonly string[];
  readonly concurrency?: number;
}): Promise<ContainerScenarioResult[]> {
  const { imageTag, scenarioIds, concurrency = 4 } = options;
  const limit = Math.max(1, Math.min(concurrency, scenarioIds.length || 1));
  const results: ContainerScenarioResult[] = [];
  let nextIndex = 0;

  const runWorker = async (): Promise<void> => {
    while (nextIndex < scenarioIds.length) {
      const scenarioId = scenarioIds[nextIndex++]!;
      const startedAt = Date.now();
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
      results.push({
        scenarioId,
        passed: true,
        durationMs: Date.now() - startedAt,
        rawStdout: stdout.trim(),
      });
    }
  };

  await Promise.all(Array.from({ length: limit }, () => runWorker()));
  return results;
}
