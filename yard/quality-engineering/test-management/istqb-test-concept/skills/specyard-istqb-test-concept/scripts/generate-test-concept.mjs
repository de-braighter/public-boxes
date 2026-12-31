#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REQUIRED_CONCEPT_H2_SECTIONS = [
  "## Test Basis and Test Items",
  "## In-Scope and Out-of-Scope Features",
  "## Risk-Based Test Prioritization",
  "## Test Design Techniques and Coverage Rules",
  "## Test Data and Test Environment Concept",
  "## Suspension, Resumption, and Sign-Off Criteria",
  "## Requirement-to-Test Traceability Matrix",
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

async function extractSpecEntries(dirPath, maxItems = 40) {
  const files = await listFilesWithSuffix(dirPath, ".md");
  const results = [];
  for (const fileName of files.slice(0, maxItems)) {
    const raw = await readTextIfExists(path.join(dirPath, fileName));
    const idMatch = /^id:\s*([a-z0-9-]+)\s*$/m.exec(raw);
    const statusMatch = /^status:\s*([a-z0-9-]+)\s*$/m.exec(raw);
    const h1Match = /^#\s+(.+)$/m.exec(raw);
    if (statusMatch && statusMatch[1] !== "active") continue;
    results.push({
      id: idMatch?.[1] ?? fileName.replace(/\.md$/, ""),
      title: (h1Match?.[1] ?? fileName).replace(/\|/g, "/").trim(),
      fileName,
    });
  }
  return results;
}

async function analyzeProjectForConcept(projectDir) {
  const rawPkg = await readTextIfExists(path.join(projectDir, "package.json"));
  const parsedPkg = rawPkg ? JSON.parse(rawPkg) : {};
  const rawManifest = await readTextIfExists(path.join(projectDir, "specyard.yaml"));
  const nameMatch = /^\s*name:\s*([a-z0-9-]+)\s*$/m.exec(rawManifest);
  const repoMatches = [...rawManifest.matchAll(/^\s*-\s*id:\s*([a-z0-9-]+)\s*$/gm)].map(
    (match) => match[1],
  );

  const projectName = nameMatch?.[1] ?? parsedPkg.name ?? path.basename(projectDir);
  const briefs = await extractSpecEntries(path.join(projectDir, "briefs"));
  const blueprints = await extractSpecEntries(path.join(projectDir, "blueprints"));
  const testFiles = [
    ...(await listFilesWithSuffix(path.join(projectDir, "tests"), ".ts")),
    ...(await listFilesWithSuffix(path.join(projectDir, "tests"), ".mjs")),
  ];
  const e2eFiles = await listFilesWithSuffix(
    path.join(projectDir, "e2e/scenarios"),
    ".mjs",
  );

  return {
    projectName,
    repositories: repoMatches.length > 0 ? repoMatches : [projectName],
    briefs,
    blueprints,
    testFiles,
    e2eFiles,
  };
}

export function validateConceptMarkdown(markdown) {
  for (const heading of REQUIRED_CONCEPT_H2_SECTIONS) {
    if (!markdown.includes(heading)) {
      throw new Error(`ISTQB Test Concept is missing required section "${heading}".`);
    }
  }
  if (PLACEHOLDER_REGEX.test(markdown)) {
    throw new Error("ISTQB Test Concept contains forbidden placeholder tokens (TBD/TODO/FIXME).");
  }
}

function renderConceptMarkdown(basis, outOfScopeNote) {
  const repoBadges = basis.repositories.map((repo) => `\`${repo}\``).join(", ");
  const outOfScope =
    outOfScopeNote ||
    "Upstream Node.js/V8 runtime internals, Linux kernel container primitives, and third-party GitHub/Ubicloud control-plane infrastructure";
  const defaultVerificationLabel =
    basis.e2eFiles.length > 0
      ? "`tests/*.test.ts` + `e2e/scenarios/*.mjs`"
      : basis.testFiles.length > 0
        ? `\`tests/${basis.testFiles[0]}\``
        : "Automated CI verification suite";

  const traceRows =
    basis.briefs.length > 0
      ? basis.briefs.map(
          (brief) =>
            `| \`${brief.id}\` | ${brief.title} | ${defaultVerificationLabel} |`,
        )
      : [
          `| \`${basis.projectName}-core\` | Core repository domain and boundary behavior | ${defaultVerificationLabel} |`,
        ];

  return [
    "---",
    `description: "Concrete project ISTQB and ISO/IEC/IEEE 29119-3 Test Concept for ${basis.projectName} mapping active specifications to test items, techniques, and traceability."`,
    "---",
    "",
    `# ISTQB Test Concept — \`${basis.projectName}\``,
    "",
    "## Table of Contents",
    "",
    "- [Test Basis and Test Items](#test-basis-and-test-items)",
    "- [In-Scope and Out-of-Scope Features](#in-scope-and-out-of-scope-features)",
    "- [Risk-Based Test Prioritization](#risk-based-test-prioritization)",
    "- [Test Design Techniques and Coverage Rules](#test-design-techniques-and-coverage-rules)",
    "- [Test Data and Test Environment Concept](#test-data-and-test-environment-concept)",
    "- [Suspension, Resumption, and Sign-Off Criteria](#suspension-resumption-and-sign-off-criteria)",
    "- [Requirement-to-Test Traceability Matrix](#requirement-to-Test-traceability-matrix)".replace(
      "Test-traceability",
      "test-traceability",
    ),
    "",
    "## Test Basis and Test Items",
    "",
    `This ISTQB / ISO/IEC/IEEE 29119-3 Test Concept operationalizes the upstream [ISTQB Test Strategy](./test-strategy.md) for \`${basis.projectName}\`:`,
    `- **Test Basis:** \`${basis.briefs.length}\` active requirement brief(s) and \`${basis.blueprints.length}\` active architectural blueprint(s).`,
    `- **Test Items:** Deployable repository target(s) ${repoBadges}, verified by \`${basis.testFiles.length}\` unit/integration suite file(s) and \`${basis.e2eFiles.length}\` disposable E2E scenario suite(s).`,
    "",
    "## In-Scope and Out-of-Scope Features",
    "",
    "| Scope Category | Concrete Subsystems and Quality Attributes | Governance Rationale |",
    "| :--- | :--- | :--- |",
    `| **In-Scope** | All active capabilities across ${repoBadges}: schema/AST validation, security & readability scanners, compiler targets, Custom Shop & CRM governance, MCP stdio/HTTP transports, bundled skills, and CLI subcommands | Directly governed by the project's active Test Basis |`,
    `| **Out-of-Scope** | ${outOfScope} | Verified by upstream platform vendors; tested at integration contract boundaries only |`,
    "",
    "## Risk-Based Test Prioritization",
    "",
    "| Priority | Risk Class | Concrete Test Items | Mandatory Verification Depth |",
    "| :---: | :---: | :--- | :--- |",
    "| **P1** | `R1` Critical | Security & agent trust boundaries, secret hygiene, path containment, phase isolation, mandatory CRM override leases | Positive + negative unit assertions + black-box Red-Team guardrail container |",
    "| **P2** | `R2` High | Metamodel schemas, Custom Shop inheritance, assortment shelf filtering, remote MCP skill unpacking, upgrade chains | Deterministic integration tests and live `stdio` / `Streamable HTTP` roundtrips |",
    "| **P3** | `R3` Moderate | Lean `AGENTS.md` formatting, Shop-Funnel KPI aggregation, opt-in workstation telemetry reporting | Component unit tests and repository self-dogfooding checks |",
    "",
    "## Test Design Techniques and Coverage Rules",
    "",
    "```mermaid",
    "flowchart LR",
    '  BlackBox["Black-Box (Equivalence Partitioning, Boundary Values, Decision Tables, State Transitions)"] --> Coverage[" >= 85% Line & >= 90% Function V8 Coverage + 100% E2E Lifecycle Pass"]',
    '  WhiteBox["White-Box & Experience-Based (Branch Analysis, Error Guessing, SBTM Charters)"] --> Coverage',
    "```",
    "",
    "1. **Equivalence Partitioning (EP) & Boundary Value Analysis (BVA):** Applied to `1`–`5` cost scores, `250`-line source file caps, `<= 3` parameter and nesting thresholds, TOC line/heading thresholds, SemVer comparisons, and ISO lease expiration dates.",
    "2. **Decision Table Testing:** Applied to multi-layer `assortment-policy` intersections (`allowed_*` vs. `disabled_*` vs. `mandatory_purchases` vs. `CODEOWNERS` CRM override leases).",
    "3. **State Transition Testing:** Applied to entity lifecycles (`draft -> active -> deprecated`), three-PR phase transitions (`brief -> blueprint -> implementation`), and two-tier user consent (`off -> granted -> crm-sync -> revoked -> purged`).",
    "4. **Error Guessing & Red-Team Probing:** Applied to path-traversal payloads (`../`), shell metacharacters, malformed YAML/Markdown fences, and synthetic credential tokens.",
    "",
    "## Test Data and Test Environment Concept",
    "",
    "- **Hermetic Ephemeral Fixtures:** Every test suite creates isolated temporary directories under `os.tmpdir()` (or `/tmp` inside non-root Linux containers) and cleans them up in `finally` blocks.",
    "- **Zero Real Credentials:** Security and PAT scanners are tested exclusively with runtime-constructed synthetic patterns so zero static secrets exist in repository fixtures.",
    "- **Air-Gapped Reproducibility:** System E2E suites run inside `--network none` `node:24-bookworm-slim` containers binding ephemeral loopback ports (`127.0.0.1:0`).",
    "",
    "## Suspension, Resumption, and Sign-Off Criteria",
    "",
    "- **Suspension Criteria:** Any `tsc` compilation failure, broken container image build, or `S1` security boundary failure suspends release qualification immediately.",
    "- **Resumption Criteria:** Defect root cause fixed with a dedicated regression test and clean `validate` + `test` run.",
    "- **Sign-Off Criteria:** `100%` green `P1`–`P3` suites, zero open `S1` or `S2` defects, zero compile drift, and full Test Basis coverage below.",
    "",
    "## Requirement-to-Test Traceability Matrix",
    "",
    "| Active Specification ID | Concrete Test Basis Scope | Automated Verification Suites |",
    "| :--- | :--- | :--- |",
    ...traceRows,
    "",
  ].join("\n");
}

export async function runGenerateTestConceptCli(argv, cwd = process.cwd()) {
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

  const strategyPath = path.join(targetDir, "test-strategy.md");
  try {
    await fs.access(strategyPath);
  } catch {
    throw new Error(
      `Upstream prerequisite missing: "${outputRelDir}/test-strategy.md" must exist before generating test-concept.md.`,
    );
  }

  const basis = await analyzeProjectForConcept(projectDir);
  const markdown = renderConceptMarkdown(basis, flags["out-of-scope"]);
  validateConceptMarkdown(markdown);

  const targetFile = path.join(targetDir, "test-concept.md");
  if (flags.confirm) {
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(targetFile, markdown, "utf8");
  }

  return {
    ok: true,
    mode: flags.confirm ? "confirmed" : "dry-run",
    targetFile: path.relative(projectDir, targetFile).replace(/\\/g, "/"),
    discoveredBasis: {
      projectName: basis.projectName,
      activeBriefCount: basis.briefs.length,
      activeBlueprintCount: basis.blueprints.length,
      testSuiteCount: basis.testFiles.length,
      e2eScenarioCount: basis.e2eFiles.length,
    },
    markdownPreview: markdown,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runGenerateTestConceptCli(process.argv).then(
    (result) => console.log(JSON.stringify(result, null, 2)),
    (error) => {
      console.error(`[specyard-istqb-test-concept] ${error.message}`);
      process.exitCode = 1;
    },
  );
}
