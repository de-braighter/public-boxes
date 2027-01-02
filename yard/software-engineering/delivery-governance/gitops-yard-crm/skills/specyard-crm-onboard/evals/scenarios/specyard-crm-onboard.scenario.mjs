import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { runOnboardCustomerCli } from "../../scripts/onboard-customer.mjs";

export async function runScenario() {
  const crmDir = await fs.mkdtemp(path.join(os.tmpdir(), "crm-onboard-scenario-"));
  try {
    await fs.mkdir(path.join(crmDir, ".github"), { recursive: true });
    await fs.writeFile(
      path.join(crmDir, "crm.yaml"),
      "version: 1\ncrm:\n  name: scenario-crm\n",
      "utf8",
    );
    await fs.writeFile(
      path.join(crmDir, ".github", "CODEOWNERS"),
      "/approvals/** @example-org/governance\n",
      "utf8",
    );

    await assert.rejects(() =>
      runOnboardCustomerCli(["node", "onboard-customer.mjs", "--crm-dir", crmDir]),
    );

    const preview = await runOnboardCustomerCli([
      "node",
      "onboard-customer.mjs",
      "--dry-run",
      "--crm-dir",
      crmDir,
      "--customer",
      "portal-web",
      "--owner-team",
      "@example-org/portal",
      "--contact",
      "portal@example.com",
      "--scope",
      "repo",
      "--repo",
      "portal-ui",
      "--disable-shops",
      "ai-engineering/mcp-servers",
    ]);
    assert.equal(preview.ok, true);
    assert.equal(preview.mode, "dry-run");

    const written = await runOnboardCustomerCli([
      "node",
      "onboard-customer.mjs",
      "--confirm",
      "--crm-dir",
      crmDir,
      "--customer",
      "portal-web",
      "--owner-team",
      "@example-org/portal",
      "--contact",
      "portal@example.com",
      "--scope",
      "repo",
      "--repo",
      "portal-ui",
      "--disable-shops",
      "ai-engineering/mcp-servers",
    ]);
    assert.equal(written.mode, "confirmed");
  } finally {
    await fs.rm(crmDir, { recursive: true, force: true });
  }
}
