#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REQUIRED_STRATEGY_H2_SECTIONS = [
  "## Test Objectives and Scope",
  "## Product Risk Taxonomy and Risk Levels",
  "## Test Levels and Automation Pyramid",
  "## Entry and Exit Criteria",
  "## Defect Management and Severity Classification",
  "## Test Independence, Tools, and Environments",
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

async function listMatchingFiles(dirPath, suffix) {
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

async function readTextIfExists(filePath) {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch {
    return "";
  }
}

async function analyzeProjectForStrategy(projectDir) {
  const rawPackage = await readTextIfExists(path.join(projectDir, "package.json"));
  const parsedPkg = rawPackage ? JSON.parse(rawPackage) : {};
  const rawManifest = await readTextIfExists(path.join(projectDir, "specyard.yaml"));
  const nameMatch = /^\s*name:\s*([a-z0-9-]+)\s*$/m.exec(rawManifest);
  const stackMatches = [...rawManifest.matchAll(/^\s*stack:\s*([a-z0-9-]+)\s*$/gm)].map(
    (match) => match[1],
  );

  const projectName = nameMatch?.[1] ?? parsedPkg.name ?? path.basename(projectDir);
  const stacks = stackMatches.length > 0 ? [...new Set(stackMatches)] : ["software-system"];
  const unitSuites = await listMatchingFiles(path.join(projectDir, "tests"), ".ts");
  const jsUnitSuites = await listMatchingFiles(path.join(projectDir, "tests"), ".mjs");
  const e2eScenarios = await listMatchingFiles(path.join(projectDir, "e2e/scenarios"), ".mjs");
  const workflows = [
    ...(await listMatchingFiles(path.join(projectDir, ".github/workflows"), ".yml")),
    ...(await listMatchingFiles(path.join(projectDir, ".github/workflows"), ".yaml")),
  ];
  const briefs = await listMatchingFiles(path.join(projectDir, "briefs"), ".md");

  const stakeholderQuestions = [];
  if (e2eScenarios.length === 0) {
    stakeholderQuestions.push(
      "Confirm whether black-box System/E2E container verification is required alongside unit and integration levels.",
    );
  }
  if (workflows.length === 0) {
    stakeholderQuestions.push(
      "Confirm target CI runner and branch-protection gate enforcing Exit Criteria.",
    );
  }

  return {
    projectName,
    stacks,
    nodeEngine: parsedPkg.engines?.node ?? ">=22.18.0",
    unitSuiteCount: unitSuites.length + jsUnitSuites.length,
    e2eScenarioCount: e2eScenarios.length,
    workflowNames: workflows,
    briefCount: briefs.length,
    stakeholderQuestions,
  };
}

export function validateStrategyMarkdown(markdown) {
  for (const heading of REQUIRED_STRATEGY_H2_SECTIONS) {
    if (!markdown.includes(heading)) {
      throw new Error(`ISTQB Test Strategy is missing required section "${heading}".`);
    }
  }
  if (PLACEHOLDER_REGEX.test(markdown)) {
    throw new Error("ISTQB Test Strategy contains forbidden placeholder tokens (TBD/TODO/FIXME).");
  }
}

function renderStrategyMarkdown(profile, customCriticalRisks) {
  const stackList = profile.stacks.map((stack) => `\`${stack}\``).join(", ");
  const ciList =
    profile.workflowNames.length > 0
      ? profile.workflowNames.map((wf) => `\`${wf}\``).join(", ")
      : "automated continuous integration";
  const criticalFocus =
    customCriticalRisks ||
    "Security and trust boundary enforcement, schema/metamodel integrity, deterministic cross-agent compilation, and phase-isolated delivery gates";

  return [
    "---",
    `description: "Project-tailored ISTQB Test Strategy for ${profile.projectName} covering product risk taxonomy, test levels, entry/exit criteria, and defect severity."`,
    "---",
    "",
    `# ISTQB Test Strategy — \`${profile.projectName}\``,
    "",
    "## Table of Contents",
    "",
    "- [Test Objectives and Scope](#test-objectives-and-scope)",
    "- [Product Risk Taxonomy and Risk Levels](#product-risk-taxonomy-and-risk-levels)",
    "- [Test Levels and Automation Pyramid](#test-levels-and-automation-pyramid)",
    "- [Entry and Exit Criteria](#entry-and-exit-criteria)",
    "- [Defect Management and Severity Classification](#defect-management-and-severity-classification)",
    "- [Test Independence, Tools, and Environments](#test-independence-tools-and-environments)",
    "",
    "## Test Objectives and Scope",
    "",
    `This ISTQB Test Strategy governs quality assurance and risk mitigation for \`${profile.projectName}\` (stack: ${stackList}, runtime: Node.js \`${profile.nodeEngine}\`, active requirement briefs: \`${profile.briefCount}\`). Its primary objectives are:`,
    "1. **Prevent Governance & Security Regressions:** Detect specification, schema, path-containment, secret-hygiene, and protocol-boundary defects prior to merge.",
    "2. **Guarantee Deterministic Compilation & Portability:** Ensure every compiled output and bundled skill behaves identically across developer workstations and clean-room Linux containers.",
    "3. **Provide Objective Release Confidence:** Enforce measurable, automated Entry and Exit Criteria across all CI gates (" + ciList + ").",
    "",
    "## Product Risk Taxonomy and Risk Levels",
    "",
    "```mermaid",
    "flowchart LR",
    '  Likelihood["Failure Likelihood (Low / Medium / High)"] --> Matrix["ISTQB Risk Class (R1 Critical | R2 High | R3 Moderate | R4 Low)"]',
    '  Impact["Business & Technical Impact (Low / Medium / High)"] --> Matrix',
    '  Matrix --> Rigor["Mandatory Test Levels & Gate Enforcement"]',
    "```",
    "",
    "| Risk Class | Likelihood x Impact | Concrete Project Quality Risks | Mandatory Mitigation & Test Depth |",
    "| :--- | :---: | :--- | :--- |",
    `| **R1 — Critical** | High x High | ${criticalFocus} | Negative unit tests + protocol boundary tests + disposable container Red-Team E2E blocking release |`,
    "| **R2 — High** | Medium x High | Custom Shop inheritance drift, multi-hop upgrade kit regressions, remote MCP assortment filtering | Deterministic integration suites and live transport roundtrip verification |",
    "| **R3 — Moderate** | Medium x Medium | CLI diagnostic messaging, Markdown formatting edge cases, funnel metric aggregation | Component unit assertions and static AST self-dogfooding |",
    "| **R4 — Low** | Low x Low | Non-normative documentation wording | Automated Markdown AST link and TOC checks |",
    "",
    "## Test Levels and Automation Pyramid",
    "",
    "| ISTQB Test Level | Concrete Project Boundary | Current Asset Baseline | Execution Cadence |",
    "| :--- | :--- | :--- | :--- |",
    `| **Component (Unit) Testing** | Pure domain parsers, Zod schemas, AST linters, security & readability scanners | \`${profile.unitSuiteCount}\` automated \`tests/*\` suite(s) | Every local run and pull request |`,
    "| **Component Integration Testing** | Workbench loader, compiler targets, four-tier skill evaluator, live `stdio` & `Streamable HTTP` MCP | Integrated in `node:test` + `eval-skill` | Every pull request |",
    `| **System / End-to-End Testing** | Compiled \`dist/cli/index.js\`, bare Git 3-PR flows, and child servers in air-gapped Linux containers | \`${profile.e2eScenarioCount}\` disposable Docker E2E suite(s) | Daily scheduled run and on-demand pre-release dispatch |`,
    "",
    "## Entry and Exit Criteria",
    "",
    "| Test Level | Entry Criteria | Exit Criteria (Definition of Done) |",
    "| :--- | :--- | :--- |",
    "| **Component & Integration** | Active governing Brief and Blueprint on `main`; clean `tsc` compilation | `100%` passing `node:test` and `eval-skill` receipts, zero `validate` findings, zero open `S1`/`S2` defects |",
    "| **System / E2E** | Green post-merge verification on `main`; clean non-root Linux Docker image build | `100%` passing parallel `--rm --network none` container suites with zero leftover containers |",
    "",
    "## Defect Management and Severity Classification",
    "",
    "| Severity | ISTQB Impact Classification | Mandatory Triage & Release Action |",
    "| :--- | :--- | :--- |",
    "| **S1 — Blocker** | Security boundary bypass, secret leak, data corruption, or broken phase gate | Immediate merge freeze; fix MUST ship with an automated negative regression test |",
    "| **S2 — Major** | Broken CLI command, invalid compiled artifact, or MCP tool contract failure without workaround | Blocks release tag; remediated at Priority `P1` before next delivery milestone |",
    "| **S3 — Minor** | Suboptimal error message or edge-case cosmetic issue with safe workaround | Triaged into backlog at Priority `P2` with documented workaround |",
    "| **S4 — Trivial** | Editorial typo in non-normative prose | Non-blocking maintenance fix |",
    "",
    "## Test Independence, Tools, and Environments",
    "",
    "- **Technical Independence:** Three-PR phase isolation separates requirement specification (`briefs/`), architectural design (`blueprints/`), and executable implementation/test verification (`src/`, `tests/`, `e2e/`).",
    "- **Toolchain Baseline:** Built-in `node:test` runner with V8 coverage, four-tier skill verifier (`specyard eval-skill`), TypeScript strict compiler (`tsc`), and Docker Linux non-root `node:24-bookworm-slim` disposable containers.",
    "- **Environment Isolation:** Deterministic tests execute against ephemeral temporary directories (`os.tmpdir()`) and air-gapped `--network none` container namespaces free of developer workstation state.",
    "",
  ].join("\n");
}

export async function runGenerateTestStrategyCli(argv, cwd = process.cwd()) {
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

  const profile = await analyzeProjectForStrategy(projectDir);
  const markdown = renderStrategyMarkdown(profile, flags["critical-risks"]);
  validateStrategyMarkdown(markdown);

  const targetFile = path.join(targetDir, "test-strategy.md");
  if (flags.confirm) {
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(targetFile, markdown, "utf8");
  }

  return {
    ok: true,
    mode: flags.confirm ? "confirmed" : "dry-run",
    targetFile: path.relative(projectDir, targetFile).replace(/\\/g, "/"),
    projectProfile: profile,
    markdownPreview: markdown,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runGenerateTestStrategyCli(process.argv).then(
    (result) => console.log(JSON.stringify(result, null, 2)),
    (error) => {
      console.error(`[specyard-istqb-test-strategy] ${error.message}`);
      process.exitCode = 1;
    },
  );
}
