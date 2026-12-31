import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  REQUIRED_MANUAL_H2_SECTIONS,
  runGenerateTestManualCli,
} from "../scripts/generate-test-manual.mjs";

test("specyard-istqb-test-manual enforces upstream test-concept.md and extracts concrete package.json scripts", async () => {
  const projectDir = await fs.mkdtemp(path.join(os.tmpdir(), "istqb-manual-"));
  try {
    await fs.writeFile(
      path.join(projectDir, "package.json"),
      JSON.stringify({
        name: "shipping-service",
        scripts: { validate: "node cli.js validate", test: "node --test" },
      }),
      "utf8",
    );

    await assert.rejects(
      () =>
        runGenerateTestManualCli([
          "node",
          "generate-test-manual.mjs",
          "--dry-run",
          "--project-dir",
          projectDir,
        ]),
      /test-concept\.md/,
    );

    await fs.mkdir(path.join(projectDir, "docs/testing"), { recursive: true });
    await fs.writeFile(
      path.join(projectDir, "docs/testing/test-concept.md"),
      "# Concept\n",
      "utf8",
    );

    const preview = await runGenerateTestManualCli([
      "node",
      "generate-test-manual.mjs",
      "--dry-run",
      "--project-dir",
      projectDir,
    ]);
    assert.deepEqual(preview.discoveredOperations.scriptNames, [
      "validate",
      "test",
    ]);

    const confirmed = await runGenerateTestManualCli([
      "node",
      "generate-test-manual.mjs",
      "--confirm",
      "--project-dir",
      projectDir,
    ]);
    assert.equal(confirmed.mode, "confirmed");
    const content = await fs.readFile(
      path.join(projectDir, "docs/testing/test-manual.md"),
      "utf8",
    );
    assert.match(content, /npm run validate/);
    for (const heading of REQUIRED_MANUAL_H2_SECTIONS) {
      assert.ok(content.includes(heading));
    }
  } finally {
    await fs.rm(projectDir, { recursive: true, force: true });
  }
});
