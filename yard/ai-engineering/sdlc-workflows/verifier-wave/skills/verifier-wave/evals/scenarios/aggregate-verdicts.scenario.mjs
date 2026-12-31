import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { runAggregateVerdictsCli } from "../../scripts/aggregate-verdicts.mjs";

export async function runScenario({ tempDir }) {
  const inputFile = path.join(tempDir, "verdicts.json");
  await fs.writeFile(
    inputFile,
    JSON.stringify([
      { gate: "build-test", status: "PASS", findings: [] },
      { gate: "reviewer", status: "PASS", findings: [] },
      { gate: "architecture", status: "PASS", findings: [] },
      { gate: "quality", status: "PASS", findings: [] },
    ]),
    "utf8",
  );
  const report = await runAggregateVerdictsCli(
    [
      "node",
      "aggregate-verdicts.mjs",
      "--input",
      "verdicts.json",
      "--repo",
      "tapas-ishtar",
      "--branch",
      "feat/punch-stream",
    ],
    tempDir,
  );
  assert.equal(report.verdict, "PASS");
  assert.equal(report.blockingCount, 0);
}
