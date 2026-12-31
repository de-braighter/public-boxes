import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { runGenerateTestManualCli } from "../../scripts/generate-test-manual.mjs";

export async function runScenario() {
  const projectDir = await fs.mkdtemp(path.join(os.tmpdir(), "istqb-manual-scen-"));
  try {
    await fs.mkdir(path.join(projectDir, "docs/testing"), { recursive: true });
    await fs.writeFile(
      path.join(projectDir, "docs/testing/test-concept.md"),
      "# Concept\n",
      "utf8",
    );
    await assert.rejects(() =>
      runGenerateTestManualCli(["node", "generate-test-manual.mjs"]),
    );
    const dry = await runGenerateTestManualCli([
      "node",
      "generate-test-manual.mjs",
      "--dry-run",
      "--project-dir",
      projectDir,
    ]);
    assert.equal(dry.ok, true);
    const confirmed = await runGenerateTestManualCli([
      "node",
      "generate-test-manual.mjs",
      "--confirm",
      "--project-dir",
      projectDir,
    ]);
    assert.equal(confirmed.mode, "confirmed");
  } finally {
    await fs.rm(projectDir, { recursive: true, force: true });
  }
}
