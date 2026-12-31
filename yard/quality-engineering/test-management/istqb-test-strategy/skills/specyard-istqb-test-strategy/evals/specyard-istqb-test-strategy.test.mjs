import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  REQUIRED_STRATEGY_H2_SECTIONS,
  runGenerateTestStrategyCli,
  validateStrategyMarkdown,
} from "../scripts/generate-test-strategy.mjs";

test("specyard-istqb-test-strategy profiles concrete project in dry-run and writes placeholder-free strategy on confirm", async () => {
  const projectDir = await fs.mkdtemp(path.join(os.tmpdir(), "istqb-strategy-"));
  try {
    await fs.mkdir(path.join(projectDir, "tests"), { recursive: true });
    await fs.writeFile(
      path.join(projectDir, "package.json"),
      JSON.stringify({ name: "ledger-api", engines: { node: ">=22.18.0" } }),
      "utf8",
    );
    await fs.writeFile(path.join(projectDir, "tests/core.test.ts"), "", "utf8");

    const preview = await runGenerateTestStrategyCli([
      "node",
      "generate-test-strategy.mjs",
      "--dry-run",
      "--project-dir",
      projectDir,
    ]);
    assert.equal(preview.mode, "dry-run");
    assert.equal(preview.projectProfile.projectName, "ledger-api");
    assert.equal(preview.projectProfile.unitSuiteCount, 1);
    await assert.rejects(() =>
      fs.access(path.join(projectDir, "docs/testing/test-strategy.md")),
    );

    const written = await runGenerateTestStrategyCli([
      "node",
      "generate-test-strategy.mjs",
      "--confirm",
      "--project-dir",
      projectDir,
    ]);
    assert.equal(written.mode, "confirmed");
    const content = await fs.readFile(
      path.join(projectDir, "docs/testing/test-strategy.md"),
      "utf8",
    );
    for (const heading of REQUIRED_STRATEGY_H2_SECTIONS) {
      assert.ok(content.includes(heading));
    }
  } finally {
    await fs.rm(projectDir, { recursive: true, force: true });
  }
});

test("specyard-istqb-test-strategy blocks path traversal and placeholder tokens", async () => {
  assert.throws(() =>
    validateStrategyMarkdown(
      `${REQUIRED_STRATEGY_H2_SECTIONS.join("\n\n")}\n\nRisk: TBD`,
    ),
  );
  await assert.rejects(() =>
    runGenerateTestStrategyCli([
      "node",
      "generate-test-strategy.mjs",
      "--dry-run",
      "--output-dir",
      "../escape",
    ]),
  );
});
