import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { executeSkillAction } from "../../scripts/run-specyard-special-order.mjs";

export async function runScenario() {
  const tempYard = await fs.mkdtemp(path.join(os.tmpdir(), "specyard-so-scen-"));
  try {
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
      "webhook-hmac",
      "--title",
      "Webhook HMAC Verification",
      "--rationale",
      "Prevents replay and forged webhook events on partner endpoints.",
    ]);
    assert.equal(dry.ok, true);
    assert.equal(dry.status, "draft");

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
      "webhook-hmac",
      "--title",
      "Webhook HMAC Verification",
      "--rationale",
      "Prevents replay and forged webhook events on partner endpoints.",
    ]);
    assert.equal(confirmed.mode, "confirmed");
  } finally {
    await fs.rm(tempYard, { recursive: true, force: true });
  }
}
