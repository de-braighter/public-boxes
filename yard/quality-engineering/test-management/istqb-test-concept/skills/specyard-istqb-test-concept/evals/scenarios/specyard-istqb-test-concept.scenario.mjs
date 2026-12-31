import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { runGenerateTestConceptCli } from "../../scripts/generate-test-concept.mjs";

export async function runScenario() {
  const projectDir = await fs.mkdtemp(path.join(os.tmpdir(), "istqb-concept-scen-"));
  try {
    await fs.mkdir(path.join(projectDir, "docs/testing"), { recursive: true });
    await fs.writeFile(
      path.join(projectDir, "docs/testing/test-strategy.md"),
      "# Strategy\n",
      "utf8",
    );
    await assert.rejects(() =>
      runGenerateTestConceptCli(["node", "generate-test-concept.mjs"]),
    );
    const dry = await runGenerateTestConceptCli([
      "node",
      "generate-test-concept.mjs",
      "--dry-run",
      "--project-dir",
      projectDir,
    ]);
    assert.equal(dry.ok, true);
    const confirmed = await runGenerateTestConceptCli([
      "node",
      "generate-test-concept.mjs",
      "--confirm",
      "--project-dir",
      projectDir,
    ]);
    assert.equal(confirmed.mode, "confirmed");
  } finally {
    await fs.rm(projectDir, { recursive: true, force: true });
  }
}
