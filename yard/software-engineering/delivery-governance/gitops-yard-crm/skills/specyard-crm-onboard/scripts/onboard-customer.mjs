#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KEBAB_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SHOP_PATH_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TEAM_REGEX = /^@[a-z0-9-]+(?:\/[a-z0-9-]+)+$/;
const COORDINATE_REGEX =
  /^[a-z0-9]+(?:-[a-z0-9]+)*(?:@(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))?$/;

function splitCsv(rawValue) {
  if (!rawValue) return [];
  return rawValue
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function parseCliFlags(argv) {
  const flags = { dryRun: false, confirm: false };
  for (let idx = 2; idx < argv.length; idx++) {
    const token = argv[idx];
    if (token === "--dry-run") flags.dryRun = true;
    else if (token === "--confirm") flags.confirm = true;
    else if (token.startsWith("--") && argv[idx + 1] !== undefined) {
      flags[token.slice(2)] = argv[++idx];
    }
  }
  return flags;
}

function validateList(entries, regex, label) {
  for (const item of entries) {
    if (!regex.test(item)) {
      throw new Error(`Invalid ${label} entry "${item}".`);
    }
  }
}

function buildAssortmentBlock(flags) {
  const block = {
    allowed_sectors: splitCsv(flags["allow-sectors"]),
    disabled_sectors: splitCsv(flags["disable-sectors"]),
    allowed_shops: splitCsv(flags["allow-shops"]),
    disabled_shops: splitCsv(flags["disable-shops"]),
    allowed_items: splitCsv(flags["allow-items"]),
    disabled_items: splitCsv(flags["disable-items"]),
  };
  validateList(block.allowed_sectors, KEBAB_REGEX, "allow-sectors");
  validateList(block.disabled_sectors, KEBAB_REGEX, "disable-sectors");
  validateList(block.allowed_shops, SHOP_PATH_REGEX, "allow-shops");
  validateList(block.disabled_shops, SHOP_PATH_REGEX, "disable-shops");
  validateList(block.allowed_items, KEBAB_REGEX, "allow-items");
  validateList(block.disabled_items, KEBAB_REGEX, "disable-items");
  return block;
}

function renderStringListYaml(indent, key, items) {
  if (items.length === 0) return [`${indent}${key}: []`];
  return [`${indent}${key}:`, ...items.map((item) => `${indent}  - ${item}`)];
}

function renderAssortmentYaml(indent, assortment) {
  return [
    `${indent}assortment:`,
    ...renderStringListYaml(`${indent}  `, "allowed_sectors", assortment.allowed_sectors),
    ...renderStringListYaml(`${indent}  `, "disabled_sectors", assortment.disabled_sectors),
    ...renderStringListYaml(`${indent}  `, "allowed_shops", assortment.allowed_shops),
    ...renderStringListYaml(`${indent}  `, "disabled_shops", assortment.disabled_shops),
    ...renderStringListYaml(`${indent}  `, "allowed_items", assortment.allowed_items),
    ...renderStringListYaml(`${indent}  `, "disabled_items", assortment.disabled_items),
  ];
}

async function verifyCrmRootIntegrity(crmRootDir) {
  let rawManifest;
  try {
    rawManifest = await fs.readFile(path.join(crmRootDir, "crm.yaml"), "utf8");
  } catch {
    throw new Error(`Target CRM directory "${crmRootDir}" is missing crm.yaml.`);
  }
  if (!/^version:\s*1\b/m.test(rawManifest)) {
    throw new Error("crm.yaml must declare version: 1.");
  }
  let rawCodeowners;
  try {
    rawCodeowners = await fs.readFile(
      path.join(crmRootDir, ".github", "CODEOWNERS"),
      "utf8",
    );
  } catch {
    throw new Error("Target CRM directory is missing .github/CODEOWNERS.");
  }
  const hasApprovalsLock = rawCodeowners
    .split(/\r?\n/)
    .map((line) => line.trim())
    .some((line) => !line.startsWith("#") && /^\/?approvals(?:\/|\s)/.test(line));
  if (!hasApprovalsLock) {
    throw new Error('.github/CODEOWNERS must lock "/approvals/**".');
  }
}

export async function runOnboardCustomerCli(argv, cwd = process.cwd()) {
  const flags = parseCliFlags(argv);
  if ((flags.dryRun && flags.confirm) || (!flags.dryRun && !flags.confirm)) {
    throw new Error('Specify exactly one execution mode: "--dry-run" or "--confirm".');
  }

  const crmRootDir = path.resolve(cwd, flags["crm-dir"] ?? ".");
  await verifyCrmRootIntegrity(crmRootDir);

  const customerId = (flags.customer ?? "").trim();
  if (!KEBAB_REGEX.test(customerId)) {
    throw new Error(`--customer "${customerId}" must be lowercase kebab-case.`);
  }
  const workbenchName = (flags.workbench ?? customerId).trim();
  if (!KEBAB_REGEX.test(workbenchName)) {
    throw new Error(`--workbench "${workbenchName}" must be lowercase kebab-case.`);
  }
  const ownerTeam = (flags["owner-team"] ?? "").trim();
  if (!TEAM_REGEX.test(ownerTeam)) {
    throw new Error(`--owner-team "${ownerTeam}" must use @org/team format.`);
  }
  const contact = (flags.contact ?? "").trim();
  if (contact.length < 3) {
    throw new Error("--contact must be at least 3 characters.");
  }
  const repoId = (flags.repo ?? "app-core").trim();
  const stack = (flags.stack ?? "typescript-node").trim();
  if (!KEBAB_REGEX.test(repoId) || !KEBAB_REGEX.test(stack)) {
    throw new Error("--repo and --stack must be lowercase kebab-case.");
  }

  const adopted = splitCsv(flags.adopted);
  validateList(adopted, COORDINATE_REGEX, "adopted");

  const emptyAssortment = {
    allowed_sectors: [],
    disabled_sectors: [],
    allowed_shops: [],
    disabled_shops: [],
    allowed_items: [],
    disabled_items: [],
  };
  const parsedAssortment = buildAssortmentBlock(flags);
  const scope = flags.scope === "repo" ? "repo" : "project";
  const projectAssortment = scope === "project" ? parsedAssortment : emptyAssortment;
  const repoAssortment = scope === "repo" ? parsedAssortment : emptyAssortment;

  for (const coord of adopted) {
    const itemId = coord.split("@")[0];
    const blocked =
      projectAssortment.disabled_items.includes(itemId) ||
      repoAssortment.disabled_items.includes(itemId) ||
      (projectAssortment.allowed_items.length > 0 && !projectAssortment.allowed_items.includes(itemId)) ||
      (repoAssortment.allowed_items.length > 0 && !repoAssortment.allowed_items.includes(itemId));
    if (blocked) {
      throw new Error(`Adopted item "${itemId}" is excluded by the configured assortment policy.`);
    }
  }

  const customersDir = path.resolve(crmRootDir, "customers");
  const targetFile = path.resolve(customersDir, `${customerId}.yaml`);
  const relativeCheck = path.relative(customersDir, targetFile);
  if (relativeCheck.startsWith("..") || path.isAbsolute(relativeCheck)) {
    throw new Error("Customer path escapes customers/ containment boundary.");
  }

  const yamlLines = [
    "version: 1",
    `customer_id: ${customerId}`,
    `workbench_name: ${workbenchName}`,
    "status: active",
    `owner_team: "${ownerTeam}"`,
    `contact: "${contact}"`,
    ...renderAssortmentYaml("", projectAssortment),
    "repositories:",
    `  - id: ${repoId}`,
    `    stack: ${stack}`,
    ...renderStringListYaml("    ", "adopted", adopted),
    ...renderAssortmentYaml("    ", repoAssortment),
    "kpis:",
    "  adoption_score: 100",
    "  override_count: 0",
    "  mean_upgrade_lag_days: 0",
    "  custom_metrics: {}",
    "",
  ];
  const yamlPreview = yamlLines.join("\n");

  if (flags.confirm) {
    await fs.mkdir(customersDir, { recursive: true });
    await fs.writeFile(targetFile, yamlPreview, "utf8");
  }

  return {
    ok: true,
    mode: flags.confirm ? "confirmed" : "dry-run",
    customerId,
    targetFile: path.relative(crmRootDir, targetFile).replace(/\\/g, "/"),
    yamlPreview,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runOnboardCustomerCli(process.argv).then(
    (result) => console.log(JSON.stringify(result, null, 2)),
    (error) => {
      console.error(`[specyard-crm-onboard] ${error.message}`);
      process.exitCode = 1;
    },
  );
}
