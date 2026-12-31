import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { runGenerateTestStrategyCli } from "../../scripts/generate-test-strategy.mjs";

export async function runScenario() {
  const projectDir = await fs.mkdtemp(path.join(os.tmpdir(), "istqb-strategy-scen-"));
  try {
    await fs.writeFile(
      path.join(projectDir, "package.json"),
      JSON.stringify({ name: "claims-engine" }),
      "utf8",
    );
    await assert.rejects(() =>
      runGenerateTestStrategyCli(["node", "generate-test-strategy.mjs"]),
    );
    const dry = await runGenerateTestStrategyCli([
      "node",
      "generate-test-strategy.mjs",
      "--dry-run",
      "--project-dir",
      projectDir,
    ]);
    assert.equal(dry.ok, true);
    const confirmed = await runGenerateTestStrategyCli([
      "node",
      "generate-test-strategy.mjs",
      "--confirm",
      "--project-dir",
      projectDir,
    ]);
    assert.equal(confirmed.mode, "confirmed");
  } finally {
    await fs.rm(projectDir, { recursive: true, force: true });
  }
}
