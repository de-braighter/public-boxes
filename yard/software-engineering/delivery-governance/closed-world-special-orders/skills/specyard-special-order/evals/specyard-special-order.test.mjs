import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { executeSkillAction } from "../scripts/run-specyard-special-order.mjs";

test("specyard-special-order enforces dry-run/confirm, composite shop names, and writes status: draft box", async () => {
  const tempYard = await fs.mkdtemp(path.join(os.tmpdir(), "specyard-so-test-"));
  try {
    await assert.rejects(() => executeSkillAction(["node", "script"]));
    await assert.rejects(() =>
      executeSkillAction([
        "node",
        "script",
        "--dry-run",
        "--yard-dir",
        tempYard,
        "--sector",
        "singleword",
        "--shop",
        "delivery-governance",
        "--slug",
        "canary-gates",
        "--rationale",
        "Standardizes progressive canary rollout health gates.",
      ]),
    );

    const dry = await executeSkillAction([
      "node",
      "script",
      "--dry-run",
      "--yard-dir",
      tempYard,
      "--sector",
      "software-engineering",
      "--shop",
      "delivery-governance",
      "--slug",
      "canary-gates",
      "--title",
      "Canary Rollout Gates",
      "--rationale",
      "Standardizes progressive canary rollout health gates.",
    ]);
    assert.equal(dry.mode, "dry-run");
    assert.equal(dry.itemId, "concept-canary-gates");

    const confirmed = await executeSkillAction([
      "node",
      "script",
      "--confirm",
      "--yard-dir",
      tempYard,
      "--sector",
      "software-engineering",
      "--shop",
      "delivery-governance",
      "--slug",
      "canary-gates",
      "--title",
      "Canary Rollout Gates",
      "--rationale",
      "Standardizes progressive canary rollout health gates.",
    ]);
    assert.equal(confirmed.mode, "confirmed");
    const datasheet = await fs.readFile(
      path.join(
        tempYard,
        "software-engineering/delivery-governance/canary-gates/datasheet.md",
      ),
      "utf8",
    );
    assert.match(datasheet, /status: draft/);
  } finally {
    await fs.rm(tempYard, { recursive: true, force: true });
  }
});
