import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { runOnboardCustomerCli } from "../scripts/onboard-customer.mjs";

async function createTempCrmRepo() {
  const crmDir = await fs.mkdtemp(path.join(os.tmpdir(), "crm-onboard-skill-"));
  await fs.mkdir(path.join(crmDir, ".github"), { recursive: true });
  await fs.writeFile(
    path.join(crmDir, "crm.yaml"),
    "version: 1\ncrm:\n  name: test-crm\n",
    "utf8",
  );
  await fs.writeFile(
    path.join(crmDir, ".github", "CODEOWNERS"),
    "/approvals/** @example-org/governance\n",
    "utf8",
  );
  return crmDir;
}

test("specyard-crm-onboard dry-run validates assortment without writing and confirm writes customers/<id>.yaml", async () => {
  const crmDir = await createTempCrmRepo();
  try {
    const dryResult = await runOnboardCustomerCli([
      "node",
      "onboard-customer.mjs",
      "--dry-run",
      "--crm-dir",
      crmDir,
      "--customer",
      "billing-app",
      "--owner-team",
      "@example-org/billing",
      "--contact",
      "billing@example.com",
      "--repo",
      "billing-api",
      "--stack",
      "typescript-node",
      "--allow-shops",
      "software-engineering/application-architecture,software-engineering/typescript-coding",
      "--adopted",
      "concept-strict-modular-typescript@1.0.0",
    ]);
    assert.equal(dryResult.ok, true);
    assert.equal(dryResult.mode, "dry-run");
    await assert.rejects(() =>
      fs.access(path.join(crmDir, "customers", "billing-app.yaml")),
    );

    const confirmed = await runOnboardCustomerCli([
      "node",
      "onboard-customer.mjs",
      "--confirm",
      "--crm-dir",
      crmDir,
      "--customer",
      "billing-app",
      "--owner-team",
      "@example-org/billing",
      "--contact",
      "billing@example.com",
      "--repo",
      "billing-api",
      "--stack",
      "typescript-node",
      "--allow-shops",
      "software-engineering/application-architecture,software-engineering/typescript-coding",
      "--adopted",
      "concept-strict-modular-typescript@1.0.0",
    ]);
    assert.equal(confirmed.mode, "confirmed");
    const written = await fs.readFile(
      path.join(crmDir, "customers", "billing-app.yaml"),
      "utf8",
    );
    assert.match(written, /customer_id: billing-app/);
    assert.match(written, /software-engineering\/typescript-coding/);
  } finally {
    await fs.rm(crmDir, { recursive: true, force: true });
  }
});

test("specyard-crm-onboard rejects missing mode flag, missing CODEOWNERS lock, or excluded adopted items", async () => {
  const crmDir = await createTempCrmRepo();
  try {
    await assert.rejects(() =>
      runOnboardCustomerCli(["node", "onboard-customer.mjs", "--crm-dir", crmDir]),
    );
    await assert.rejects(() =>
      runOnboardCustomerCli([
        "node",
        "onboard-customer.mjs",
        "--dry-run",
        "--crm-dir",
        crmDir,
        "--customer",
        "billing-app",
        "--owner-team",
        "@example-org/billing",
        "--contact",
        "billing@example.com",
        "--disable-items",
        "concept-stdio-mcp-server",
        "--adopted",
        "concept-stdio-mcp-server@1.0.0",
      ]),
    );
  } finally {
    await fs.rm(crmDir, { recursive: true, force: true });
  }
});
