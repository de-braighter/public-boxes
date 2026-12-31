#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ISSUE_REGEX = /^[A-Z][A-Z0-9_]+-[1-9]\d*$/;
const SPECIFICATIONS_DIR = "docs/specs";

function parseCliArgs(argv) {
  const inputIndex = argv.indexOf("--input");
  return { inputPath: argv[inputIndex + 1], hasInput: inputIndex > 0, isConfirmed: argv.includes("--confirm") };
}

function requireText(value, name) {
  if (typeof value !== "string" || value.trim() === "" || value.includes("\n")) {
    throw new Error(`"${name}" must be one line of text.`);
  }
  return value.trim();
}

function requireList(value, name) {
  if (!Array.isArray(value)) throw new Error(`"${name}" must be a list.`);
  return value;
}

export function slugOf(title) {
  const words = title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const slug = words.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  if (!slug) throw new Error(`"title" must hold Latin letters or digits.`);
  return slug;
}

function renderCriterion(criterion, index) {
  const name = `criteria[${index}]`;
  return [
    `### AC-${index + 1}: ${requireText(criterion?.title, `${name}.title`)}`,
    "",
    `- **Given** ${requireText(criterion.given, `${name}.given`)}`,
    `- **When** ${requireText(criterion.when, `${name}.when`)}`,
    `- **Then** ${requireText(criterion.then, `${name}.then`)}`,
    "",
  ];
}

/** Renders a draft. The status is always "draft", because only a person approves. */
export function renderSpecification(draft) {
  const issue = requireText(draft.issue, "issue");
  if (!ISSUE_REGEX.test(issue)) throw new Error(`"${issue}" is not an issue key such as SHOP-123.`);
  const title = requireText(draft.title, "title");
  const criteria = requireList(draft.criteria, "criteria");
  if (criteria.length === 0) throw new Error("At least one acceptance criterion is needed.");
  const questions = requireList(draft.openQuestions ?? [], "openQuestions");
  const questionLines = questions.map((question, index) => `- ${requireText(question, `openQuestions[${index}]`)}`);
  const markdown = [
    "---",
    `description: ${JSON.stringify(requireText(draft.summary, "summary"))}`,
    `issue: ${issue}`,
    "status: draft",
    "---",
    "",
    `# ${issue}: ${title}`,
    "",
    "## Goal",
    "",
    requireText(draft.goal, "goal"),
    "",
    `**Out of scope:** ${requireText(draft.outOfScope, "outOfScope")}`,
    "",
    "## Acceptance Criteria",
    "",
    ...criteria.flatMap(renderCriterion),
    "## Open Questions",
    "",
    ...(questionLines.length > 0 ? questionLines : ["None."]),
    "",
  ].join("\n");
  return { issue, fileName: `${issue}-${slugOf(title)}.md`, markdown };
}

export async function runWriteSpecification(argv, cwd = process.cwd()) {
  const { inputPath, hasInput, isConfirmed } = parseCliArgs(argv);
  if (!hasInput || !inputPath) throw new Error("Provide --input <draft.json>.");
  const draft = JSON.parse(await fs.readFile(path.resolve(cwd, inputPath), "utf8"));
  const { issue, fileName, markdown } = renderSpecification(draft);
  const targetDir = path.join(cwd, SPECIFICATIONS_DIR);
  const existingNames = await fs.readdir(targetDir).catch(() => []);
  const existingName = existingNames.find((name) => name.startsWith(`${issue}-`));
  if (existingName) throw new Error(`${SPECIFICATIONS_DIR}/${existingName} already describes ${issue}. Edit that file.`);
  const filePath = `${SPECIFICATIONS_DIR}/${fileName}`;
  if (!isConfirmed) return { mode: "dry-run", filePath, markdown };
  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(path.join(cwd, filePath), markdown, { encoding: "utf8", flag: "wx" });
  return { mode: "created", filePath };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runWriteSpecification(process.argv)
    .then((result) => console.log(JSON.stringify(result, null, 2)))
    .catch((error) => {
      console.error(`[change-specification-draft ERROR] ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
    });
}
