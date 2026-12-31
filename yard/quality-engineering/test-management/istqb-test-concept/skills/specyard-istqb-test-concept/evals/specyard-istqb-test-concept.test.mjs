import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  REQUIRED_CONCEPT_H2_SECTIONS,
  runGenerateTestConceptCli,
} from "../scripts/generate-test-concept.mjs";

test("specyard-istqb-test-concept enforces upstream test-strategy.md and traces active briefs into test-concept.md", async () => {
  const projectDir = await fs.mkdtemp(path.join(os.tmpdir(), "istqb-concept-"));
  try {
    await fs.mkdir(path.join(projectDir, "briefs"), { recursive: true });
    await fs.writeFile(
      path.join(projectDir, "briefs/01-checkout.md"),
      "---\nid: brief-checkout\nstatus: active\n---\n\n# Checkout Calculation Brief\n",
      "utf8",
    );

    await assert.rejects(
      () =>
        runGenerateTestConceptCli([
          "node",
          "generate-test-concept.mjs",
          "--dry-run",
          "--project-dir",
          projectDir,
        ]),
      /test-strategy\.md/,
    );

    await fs.mkdir(path.join(projectDir, "docs/testing"), { recursive: true });
    await fs.writeFile(
      path.join(projectDir, "docs/testing/test-strategy.md"),
      "# Strategy\n",
      "utf8",
    );

    const preview = await runGenerateTestConceptCli([
      "node",
      "generate-test-concept.mjs",
      "--dry-run",
      "--project-dir",
      projectDir,
    ]);
    assert.equal(preview.discoveredBasis.activeBriefCount, 1);

    const confirmed = await runGenerateTestConceptCli([
      "node",
      "generate-test-concept.mjs",
      "--confirm",
      "--project-dir",
      projectDir,
    ]);
    assert.equal(confirmed.mode, "confirmed");
    const content = await fs.readFile(
      path.join(projectDir, "docs/testing/test-concept.md"),
      "utf8",
    );
    assert.match(content, /brief-checkout/);
    for (const heading of REQUIRED_CONCEPT_H2_SECTIONS) {
      assert.ok(content.includes(heading));
    }
  } finally {
    await fs.rm(projectDir, { recursive: true, force: true });
  }
});
