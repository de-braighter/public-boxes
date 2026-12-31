#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REQUIRED_MANUAL_H2_SECTIONS = [
  "## Environment Setup and Preflight Verification",
  "## Automated Test Execution Runbook",
  "## Exploratory and Session-Based Testing Protocol",
  "## Defect Reporting and Triage Procedure",
  "## Release Readiness and Sign-Off Checklist",
];

const PLACEHOLDER_REGEX = /\b(?:TBD|TODO|FIXME)\b|Lorem ipsum/i;

function parseFlags(argv) {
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

async function readTextIfExists(filePath) {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch {
    return "";
  }
}

async function listFilesWithSuffix(dirPath, suffix) {
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(suffix))
      .map((entry) => entry.name)
      .sort();
  } catch {
    return [];
  }
}

async function analyzeProjectForManual(projectDir) {
  const rawPkg = await readTextIfExists(path.join(projectDir, "package.json"));
  const parsedPkg = rawPkg ? JSON.parse(rawPkg) : {};
  const rawNodeVersion = (
    await readTextIfExists(path.join(projectDir, ".node-version"))
  ).trim();
  const rawManifest = await readTextIfExists(path.join(projectDir, "specyard.yaml"));
  const nameMatch = /^\s*name:\s*([a-z0-9-]+)\s*$/m.exec(rawManifest);

  const projectName = nameMatch?.[1] ?? parsedPkg.name ?? path.basename(projectDir);
  const scripts = parsedPkg.scripts ?? {};
  const e2eScenarios = (
    await listFilesWithSuffix(path.join(projectDir, "e2e/scenarios"), ".mjs")
  ).map((name) => name.replace(/\.mjs$/, ""));
  const workflows = [
    ...(await listFilesWithSuffix(path.join(projectDir, ".github/workflows"), ".yml")),
    ...(await listFilesWithSuffix(path.join(projectDir, ".github/workflows"), ".yaml")),
  ];

  return {
    projectName,
    nodeVersion: rawNodeVersion || parsedPkg.engines?.node || ">=22.18.0",
    scripts,
    e2eScenarios,
    workflows,
  };
}

export function validateManualMarkdown(markdown) {
  for (const heading of REQUIRED_MANUAL_H2_SECTIONS) {
    if (!markdown.includes(heading)) {
      throw new Error(`ISTQB Test Manual is missing required section "${heading}".`);
    }
  }
  if (PLACEHOLDER_REGEX.test(markdown)) {
    throw new Error("ISTQB Test Manual contains forbidden placeholder tokens (TBD/TODO/FIXME).");
  }
}

function buildScriptRunbookRows(info) {
  const rows = [];
  if (info.scripts.validate) {
    rows.push(
      "| **Static Governance & Security Audit** | `npm run validate` | Zero AST, schema, readability, secret, or receipt findings |",
    );
  }
  if (info.scripts.compile) {
    rows.push(
      "| **Artifact Compilation & Drift Check** | `npm run compile` | Compiles deterministic outputs with zero validation errors |",
    );
  }
  if (info.scripts["eval-skill"]) {
    rows.push(
      "| **Four-Tier Bundled Skill Evaluation** | `npm run eval-skill` | Executes Tier-1 tests & Tier-4 scenarios and verifies `receipt.json` |",
    );
  }
  if (info.scripts.test) {
    rows.push(
      "| **Component & Protocol Test Suite** | `npm test` | `100%` passing `node:test` assertions |",
    );
    rows.push(
      "| **V8 Line/Branch/Function Coverage** | `node --test --experimental-test-coverage tests/*.test.ts` | Prints per-file V8 line, branch, and function coverage table |",
    );
  }
  if (info.scripts.build) {
    rows.push(
      "| **Strict TypeScript Build** | `npm run build` | Clean `tsc` emit into `dist/` with exit code `0` |",
    );
  }
  if (info.scripts["test:e2e"]) {
    rows.push(
      "| **Parallel Linux Docker E2E Suite** | `npm run test:e2e` | All disposable `--rm --network none` containers pass with zero residue |",
    );
    for (const scenarioId of info.e2eScenarios) {
      rows.push(
        `| **Single E2E Container (` +
          scenarioId +
          `)** | \`npm run test:e2e -- --skip-build --scenario ${scenarioId}\` | Isolated container report \`"passed": true\` |`,
      );
    }
  }
  if (rows.length === 0) {
    rows.push(
      "| **Automated Repository Test Suite** | `node --test` | Exit code `0` across all test files |",
    );
  }
  return rows;
}

function renderManualMarkdown(info) {
  const workflowBadges =
    info.workflows.length > 0
      ? info.workflows.map((wf) => `\`${wf}\``).join(", ")
      : "`ci`";

  return [
    "---",
    `description: "Operational ISTQB Test Manual for ${info.projectName} covering preflight setup, automated and container suite execution, exploratory charters, defect triage, and sign-off."`,
    "---",
    "",
    `# ISTQB Operational Test Manual — \`${info.projectName}\``,
    "",
    "## Table of Contents",
    "",
    "- [Environment Setup and Preflight Verification](#environment-setup-and-preflight-verification)",
    "- [Automated Test Execution Runbook](#automated-test-execution-runbook)",
    "- [Exploratory and Session-Based Testing Protocol](#exploratory-and-session-based-testing-protocol)",
    "- [Defect Reporting and Triage Procedure](#defect-reporting-and-triage-procedure)",
    "- [Release Readiness and Sign-Off Checklist](#release-readiness-and-sign-off-checklist)",
    "",
    "## Environment Setup and Preflight Verification",
    "",
    `Follow these steps before executing test cycles for \`${info.projectName}\` (governed by [ISTQB Test Strategy](./test-strategy.md) and [ISTQB Test Concept](./test-concept.md)):`,
    `1. **Verify Runtime Version:** Confirm Node.js matches \`${info.nodeVersion}\` via \`node --version\`.`,
    "2. **Install Clean Dependencies:** Run `npm ci --no-audit --no-fund` from a clean Git working tree (`git status --short` empty).",
    "3. **Verify Container Engine (For System E2E):** Confirm the Linux Docker daemon is reachable via `docker info` prior to running disposable container suites.",
    "",
    "## Automated Test Execution Runbook",
    "",
    "| Test Execution Scope | Exact Command | Pass Criterion |",
    "| :--- | :--- | :--- |",
    ...buildScriptRunbookRows(info),
    "",
    "## Exploratory and Session-Based Testing Protocol",
    "",
    "Complement automated regression suites with time-boxed (`45`-minute) Session-Based Test Management (SBTM) charters targeting `R1`/`R2` boundaries:",
    "- **Charter Header:** Record `Target Subsystem`, `Risk Class (R1/R2)`, `Tester / Agent Persona`, and `Mission Statement`.",
    "- **Execution Heuristics:** Probe malformed frontmatter, cross-platform path separators (`\\` vs. `/`), narrow vs. wide CRM assortments, expired override leases, and disconnected remote HTTP MCP URLs.",
    "- **Debrief Conversion Rule:** Every defect or unhandled edge case uncovered during an exploratory charter MUST be captured as a permanent `node:test` or `e2e/scenarios/*.mjs` regression test.",
    "",
    "## Defect Reporting and Triage Procedure",
    "",
    "```mermaid",
    "flowchart LR",
    '  Found["Failure in Local Run, CI Gate, or Exploratory Session"] --> Record["Structured Defect Report (Spec ID + Minimal Repro + Severity S1-S4)"]',
    '  Record --> Triage["ISTQB Triage (Freeze Merge on S1 | Block Release on S2 | Backlog S3/S4)"]',
    '  Triage --> Verify["Fix + Automated Regression Test + Zero-Drift Compile"]',
    "```",
    "",
    "1. **Mandatory Defect Fields:** Governing Brief/Blueprint ID, affected module or CLI command, deterministic reproduction steps, expected vs. actual result, and Severity (`S1`–`S4` per `test-strategy.md`).",
    "2. **CI Failure Handling (" +
      workflowBadges +
      "):** Inspect structured `[rule-id]` findings or container JSON `error_message` output; never bypass branch protection or delete failing assertions.",
    "",
    "## Release Readiness and Sign-Off Checklist",
    "",
    "1. All automated runbook commands above exit `0` locally and across CI pipelines (" +
      workflowBadges +
      ").",
    "2. `git diff --exit-code` confirms zero uncompiled artifact or schema drift.",
    "3. Zero open `S1` (Blocker) or `S2` (Major) defects remain.",
    "4. `test-strategy.md`, `test-concept.md`, and `test-manual.md` pass Yardmaster AST, H2-completeness, and zero-placeholder checks.",
    "",
  ].join("\n");
}

export async function runGenerateTestManualCli(argv, cwd = process.cwd()) {
  const flags = parseFlags(argv);
  if ((flags.dryRun && flags.confirm) || (!flags.dryRun && !flags.confirm)) {
    throw new Error('Specify exactly one execution mode: "--dry-run" or "--confirm".');
  }

  const projectDir = path.resolve(cwd, flags["project-dir"] ?? ".");
  const outputRelDir = (flags["output-dir"] ?? "docs/testing").trim();
  const targetDir = path.resolve(projectDir, outputRelDir);
  const relCheck = path.relative(projectDir, targetDir);
  if (relCheck.startsWith("..") || path.isAbsolute(relCheck)) {
    throw new Error("Output directory escapes project containment boundary.");
  }

  const conceptPath = path.join(targetDir, "test-concept.md");
  try {
    await fs.access(conceptPath);
  } catch {
    throw new Error(
      `Upstream prerequisite missing: "${outputRelDir}/test-concept.md" must exist before generating test-manual.md.`,
    );
  }

  const info = await analyzeProjectForManual(projectDir);
  const markdown = renderManualMarkdown(info);
  validateManualMarkdown(markdown);

  const targetFile = path.join(targetDir, "test-manual.md");
  if (flags.confirm) {
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(targetFile, markdown, "utf8");
  }

  return {
    ok: true,
    mode: flags.confirm ? "confirmed" : "dry-run",
    targetFile: path.relative(projectDir, targetFile).replace(/\\/g, "/"),
    discoveredOperations: {
      projectName: info.projectName,
      nodeVersion: info.nodeVersion,
      scriptNames: Object.keys(info.scripts),
      e2eScenarios: info.e2eScenarios,
      workflows: info.workflows,
    },
    markdownPreview: markdown,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runGenerateTestManualCli(process.argv).then(
    (result) => console.log(JSON.stringify(result, null, 2)),
    (error) => {
      console.error(`[specyard-istqb-test-manual] ${error.message}`);
      process.exitCode = 1;
    },
  );
}
