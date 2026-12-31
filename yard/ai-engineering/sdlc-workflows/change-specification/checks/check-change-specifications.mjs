#!/usr/bin/env node
// Checks every change specification, and that a test names each acceptance criterion of a finished one.
import fs from "node:fs";
import path from "node:path";

const SPECIFICATION_NAME_REGEX = /^([A-Z][A-Z0-9_]+-[1-9]\d*)-[a-z0-9-]+\.md$/;
const TEST_FILE_REGEX = /(?:Tests?|IT)\.(?:java|kt)$|\.(?:spec|test)\.[cm]?[jt]sx?$/;
const IGNORED_FOLDERS = new Set(["node_modules", "target", "build", "dist", "out"]);
const STATUSES = ["draft", "approved", "done"];
const SECTIONS = ["Goal", "Acceptance Criteria", "Open Questions"];
const STEPS = ["Given", "When", "Then"];
const NO_QUESTIONS_REGEX = /^none\.?$/i;

function listTestTexts(folder) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      return entry.name.startsWith(".") || IGNORED_FOLDERS.has(entry.name) ? [] : listTestTexts(entryPath);
    }
    return entry.isFile() && TEST_FILE_REGEX.test(entry.name) ? [fs.readFileSync(entryPath, "utf8")] : [];
  });
}

function readField(frontmatter, name) {
  const match = new RegExp(`^${name}:[ \\t]*(.+)$`, "m").exec(frontmatter);
  return match?.[1].trim().replace(/^["']|["']$/g, "");
}

/** Returns the text below each heading of one level, by its title. */
function splitByHeading(text, marker) {
  const blocks = `\n${text}`.split(`\n${marker} `).slice(1);
  return new Map(
    blocks.map((block) => {
      const [title = "", ...lines] = block.split("\n");
      return [title.trim(), lines.join("\n").trim()];
    }),
  );
}

function inspectCriterion(title, body, position) {
  const problems = [];
  if (!title.startsWith(`AC-${position}: `)) problems.push(`"### ${title}" must start with "AC-${position}: ".`);
  const missingSteps = STEPS.filter((step) => !new RegExp(`^- \\*\\*${step}\\*\\* \\S`, "m").test(body));
  if (missingSteps.length > 0) problems.push(`AC-${position} lacks ${missingSteps.join(", ")}.`);
  return problems;
}

function inspectSpecification({ fileName, text, testTexts }) {
  const issue = SPECIFICATION_NAME_REGEX.exec(fileName)?.[1];
  if (!issue) return ['The file name must be an issue key and words, such as "SHOP-123-voucher-code.md".'];
  const [, frontmatter = "", body = ""] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text) ?? [];
  const status = readField(frontmatter, "status");
  const sections = splitByHeading(body, "##");
  const problems = SECTIONS.filter((section) => !sections.get(section)).map(
    (section) => `The section "## ${section}" is missing or empty.`,
  );
  if (readField(frontmatter, "issue") !== issue) problems.push(`"issue" must be ${issue}, as in the file name.`);
  if (!STATUSES.includes(status)) problems.push(`"status" must be one of ${STATUSES.join(", ")}.`);
  if (!new RegExp(`^# ${issue}: \\S`, "m").test(body)) problems.push(`The title must start with "# ${issue}: ".`);

  const criteria = [...splitByHeading(sections.get("Acceptance Criteria") ?? "", "###")];
  if (criteria.length === 0) problems.push("At least one criterion such as \"### AC-1: ...\" is needed.");
  problems.push(...criteria.flatMap(([title, steps], index) => inspectCriterion(title, steps, index + 1)));

  if (status !== "draft" && !NO_QUESTIONS_REGEX.test(sections.get("Open Questions") ?? "")) {
    problems.push(`Status ${status} needs "None." under "## Open Questions".`);
  }
  if (status === "done") {
    const untested = criteria
      .map((_, index) => `${issue} AC-${index + 1}`)
      .filter((reference) => !testTexts.some((testText) => new RegExp(`\\b${reference}\\b`).test(testText)));
    if (untested.length > 0) problems.push(`No test names ${untested.join(", ")}.`);
  }
  return problems;
}

const rootDir = path.resolve(process.argv[2] ?? ".");
const specificationsDir = path.join(rootDir, "docs", "specs");
const fileNames = fs.existsSync(specificationsDir)
  ? fs.readdirSync(specificationsDir).filter((fileName) => fileName.endsWith(".md") && fileName !== "README.md")
  : [];
const testTexts = fileNames.length > 0 ? listTestTexts(rootDir) : [];
let problemCount = 0;
for (const fileName of fileNames.sort()) {
  const text = fs.readFileSync(path.join(specificationsDir, fileName), "utf8").replace(/\r\n/g, "\n");
  for (const problem of inspectSpecification({ fileName, text, testTexts })) {
    problemCount += 1;
    console.error(`docs/specs/${fileName}: ${problem}`);
  }
}
if (problemCount === 0) console.log(`[OK] Checked ${fileNames.length} change specification(s).`);
process.exitCode = problemCount === 0 ? 0 : 1;
