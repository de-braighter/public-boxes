#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const COMPOSITE_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parseArguments(argv) {
  const options = { yardDir: "./yard", type: "concept", packages: "" };
  for (let index = 2; index < argv.length; index++) {
    const token = argv[index];
    if (token === "--dry-run") options.dryRun = true;
    else if (token === "--confirm") options.confirm = true;
    else if (token === "--yard-dir") options.yardDir = argv[++index] ?? "";
    else if (token === "--sector") options.sector = argv[++index] ?? "";
    else if (token === "--shop") options.shop = argv[++index] ?? "";
    else if (token === "--slug") options.slug = argv[++index] ?? "";
    else if (token === "--type") options.type = argv[++index] ?? "concept";
    else if (token === "--title") options.title = argv[++index] ?? "";
    else if (token === "--rationale") options.rationale = argv[++index] ?? "";
    else if (token === "--packages") options.packages = argv[++index] ?? "";
  }
  return options;
}

function buildDraftDatasheet({ itemId, itemType, shop, title, rationale, allowedPackages }) {
  const pkgYaml =
    allowedPackages.length === 0
      ? "  allowed_packages: []"
      : ["  allowed_packages:", ...allowedPackages.map((pkg) => `    - "${pkg}"`)].join("\n");
  return [
    "---",
    `id: ${itemId}`,
    `type: ${itemType}`,
    "status: draft",
    'version: "1.0.0"',
    'scope: "src/**"',
    `summary: ${JSON.stringify(`Special-order ${itemType} proposal for ${title}: ${rationale}`.slice(0, 235))}`,
    `tags: [special-order, ${shop}]`,
    `category: ${shop}`,
    "when_to_use:",
    `  - ${JSON.stringify(rationale)}`,
    "when_not_to_use:",
    '  - "Repositories without this domain or runtime boundary requirement"',
    "cost:",
    "  complexity: 2",
    "  setup_effort: 2",
    "  operational_overhead: 1",
    "  token_footprint: 1",
    "constraints:",
    "  allowed_stacks: [typescript-node, python, go]",
    pkgYaml,
    "  min_team_size: 1",
    "  requires: []",
    "  conflicts_with: []",
    "---",
    "",
    `# ${title} (Special-Order Proposal)`,
    "",
    `${rationale} Proposed as \`status: draft\` awaiting human Yardmaster review.`,
    "",
    "## Trade-Off Summary",
    "",
    "| Pros | Cons |",
    "| :--- | :--- |",
    `| Standardizes ${title} inside the closed-world Yard | Requires Yardmaster review and activation before production adoption |`,
    "",
    "## Structural Datasheet",
    "",
    "```mermaid",
    "flowchart LR",
    `  Input["Domain Boundary"] --> Guard["${title.replace(/"/g, "'")}"]`,
    "```",
    "",
    "## Mandatory Agent Rules",
    "",
    `1. **Wait for Activation:** Do not adopt \`${itemId}\` until a human Yardmaster promotes \`status: draft\` to \`status: active\`.`,
    `2. **Enforce Deterministic Boundaries:** Apply ${title} consistently across all in-scope modules.`,
    "",
    "## DO and DON'T Examples",
    "",
    "### DO: Follow the Governed Boundary Contract",
    "",
    "```yaml",
    `adopted: [${itemId}@1.0.0]`,
    "```",
    "",
    "### DON'T: Adopt Before Yardmaster Sign-Off",
    "",
    "```yaml",
    "status: draft",
    "```",
    "",
  ].join("\n");
}

function buildDraftBrochure({ slug, itemId, shop, title, rationale }) {
  return [
    "---",
    `id: brochure-${slug}`,
    "type: brochure",
    "status: draft",
    `item_id: ${itemId}`,
    `tagline: ${JSON.stringify(`Special-order proposal standardizing ${title} across governed teams.`.slice(0, 115))}`,
    `headline: ${JSON.stringify(`Deliver deterministic ${title} governance without ad-hoc workarounds.`.slice(0, 155))}`,
    `summary: ${JSON.stringify(`Human special-order showcase for ${itemId}: ${rationale}`.slice(0, 235))}`,
    "target_audience:",
    '  - "Architecture Review Board"',
    '  - "Product Engineering Tech Leads"',
    "highlights:",
    `  - ${JSON.stringify(rationale.slice(0, 175))}`,
    '  - "Starts safely in status: draft awaiting Yardmaster sign-off"',
    '  - "Zero marketing tokens added to AI agent context windows"',
    `tags: [brochure, special-order, ${shop}]`,
    "---",
    "",
    `# ${title} — Special-Order Showcase`,
    "",
    "## Executive Pitch",
    "",
    `${rationale} Publishing \`${itemId}\` as a governed Product Box replaces one-off team workarounds with an auditable Yard standard.`,
    "",
    "## Before and After",
    "",
    "| Dimension | Without This Product Box | With This Product Box |",
    "| :--- | :--- | :--- |",
    `| **Consistency** | Ad-hoc project workarounds for ${title} | Shared, versioned Yard contract with transparent cost scores |`,
    "",
    "## What Is Inside the Box",
    "",
    `- Draft \`datasheet.md\` and \`brochure.md\` ready for Yardmaster pull-request review.`,
    "",
    "## Adoption Impact",
    "",
    `- Eliminates unreviewed drift while expanding the closed-world Yard catalog organically.`,
    "",
  ].join("\n");
}

export async function executeSkillAction(argv) {
  const opts = parseArguments(argv);
  if (Boolean(opts.dryRun) === Boolean(opts.confirm)) {
    throw new Error("Pass exactly one of --dry-run or --confirm.");
  }
  if (!opts.sector || !COMPOSITE_REGEX.test(opts.sector)) {
    throw new Error("--sector must be a composite kebab-case name (<qualifier>-<subject>).");
  }
  if (!opts.shop || !COMPOSITE_REGEX.test(opts.shop)) {
    throw new Error("--shop must be a composite kebab-case name (<qualifier>-<subject>).");
  }
  if (!opts.slug || !SLUG_REGEX.test(opts.slug)) {
    throw new Error("--slug must be lowercase kebab-case.");
  }
  if (opts.type !== "concept" && opts.type !== "architecture") {
    throw new Error('--type must be "concept" or "architecture".');
  }
  const title = (opts.title || opts.slug).trim();
  const rationale = (
    opts.rationale || `Addresses closed-world demand for ${title}.`
  ).trim();
  if (rationale.length < 15) {
    throw new Error("--rationale must be at least 15 characters.");
  }

  const yardRoot = path.resolve(opts.yardDir);
  const targetBoxDir = path.resolve(yardRoot, opts.sector, opts.shop, opts.slug);
  const relativeCheck = path.relative(yardRoot, targetBoxDir);
  if (relativeCheck.startsWith("..") || path.isAbsolute(relativeCheck)) {
    throw new Error("Target box directory escapes --yard-dir.");
  }

  const prefix = opts.type === "architecture" ? "arch" : "concept";
  const itemId = opts.slug.startsWith(`${prefix}-`)
    ? opts.slug
    : `${prefix}-${opts.slug}`;
  const allowedPackages = opts.packages
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

  const datasheetPath = path.join(targetBoxDir, "datasheet.md");
  const brochurePath = path.join(targetBoxDir, "brochure.md");
  try {
    await fs.access(datasheetPath);
    throw new Error(`Special-order box already exists at "${datasheetPath}".`);
  } catch (caughtError) {
    if (caughtError && caughtError.code !== "ENOENT") throw caughtError;
  }

  const datasheetPreview = buildDraftDatasheet({
    itemId,
    itemType: opts.type,
    shop: opts.shop,
    title,
    rationale,
    allowedPackages,
  });
  const brochurePreview = buildDraftBrochure({
    slug: opts.slug,
    itemId,
    shop: opts.shop,
    title,
    rationale,
  });

  if (opts.confirm) {
    await fs.mkdir(targetBoxDir, { recursive: true });
    await fs.writeFile(datasheetPath, datasheetPreview, "utf8");
    await fs.writeFile(brochurePath, brochurePreview, "utf8");
  }

  return {
    ok: true,
    mode: opts.dryRun ? "dry-run" : "confirmed",
    status: "draft",
    itemId,
    targetBoxDir: `${opts.sector}/${opts.shop}/${opts.slug}`,
    plannedFiles: [
      `${opts.sector}/${opts.shop}/${opts.slug}/datasheet.md`,
      `${opts.sector}/${opts.shop}/${opts.slug}/brochure.md`,
    ],
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  executeSkillAction(process.argv).then(
    (outcome) => console.log(JSON.stringify(outcome, null, 2)),
    (failure) => {
      console.error(failure instanceof Error ? failure.message : String(failure));
      process.exit(1);
    },
  );
}
