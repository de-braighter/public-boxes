#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parseCliArgs(argv) {
  const args = {};
  for (let idx = 2; idx < argv.length; idx++) {
    const token = argv[idx];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    if (key === "dry-run" || key === "confirm") {
      args[key] = true;
    } else {
      args[key] = argv[++idx] ?? "";
    }
  }
  return args;
}

export function computeNextDesignNoteId(existingFileNames) {
  let maxNumber = 0;
  for (const name of existingFileNames) {
    const match = /^DN-(\d{4})-/.exec(name);
    if (match) {
      const parsed = Number(match[1]);
      if (parsed > maxNumber) maxNumber = parsed;
    }
  }
  const nextNumber = maxNumber + 1;
  return `DN-${String(nextNumber).padStart(4, "0")}`;
}

export async function runScaffoldDesignNote(argv, cwd = process.cwd()) {
  const args = parseCliArgs(argv);
  const slug = (args.slug ?? "").trim();
  if (!SLUG_REGEX.test(slug)) {
    throw new Error(`Invalid --slug "${slug}": must be lowercase kebab-case.`);
  }
  const title = (args.title ?? "").trim();
  const summary = (args.summary ?? "").trim();
  if (title.length < 5 || summary.length < 10) {
    throw new Error("Provide --title (>= 5 chars) and --summary (>= 10 chars).");
  }

  const targetDir = path.resolve(cwd, args.dir ?? "docs/design-notes");
  const existingFiles = await fs.readdir(targetDir).catch(() => []);
  const dnId = computeNextDesignNoteId(existingFiles);
  const fileName = `${dnId}-${slug}.md`;
  const contextText =
    (args.context ?? "").trim() ||
    "Document the architectural force or boundary constraint driving this change.";
  const decisionText =
    (args.decision ?? "").trim() ||
    "State the chosen contract, module boundary, or schema design.";
  const consequencesText =
    (args.consequences ?? "").trim() ||
    "List concrete trade-offs, invariants, and verification checks.";

  const noteMarkdown = [
    `---`,
    `description: ${JSON.stringify(summary)}`,
    `---`,
    ``,
    `# ${dnId}: ${title}`,
    ``,
    `## Context`,
    ``,
    contextText,
    ``,
    `## Decision`,
    ``,
    decisionText,
    ``,
    `## Consequences`,
    ``,
    consequencesText,
    ``,
  ].join("\n");

  const indexFileName =
    existingFiles.find((name) => /^DN-0000-.*\.md$/.test(name)) ??
    "DN-0000-index.md";
  const indexRow = `| \`${dnId}\` | \`active\` | ${summary} | [${fileName}](./${fileName}) |`;

  if (args["dry-run"] || !args.confirm) {
    return {
      mode: "dry-run",
      dnId,
      fileName,
      indexFileName,
      indexRow,
      noteMarkdown,
    };
  }

  await fs.mkdir(targetDir, { recursive: true });
  const indexPath = path.join(targetDir, indexFileName);
  const existingIndex = await fs.readFile(indexPath, "utf8").catch(() => "");
  const nextIndex = existingIndex
    ? `${existingIndex.trimEnd()}\n${indexRow}\n`
    : [
        `---`,
        `description: "Canonical index of repository Design Notes."`,
        `---`,
        ``,
        `# DN-0000: Design Notes Index`,
        ``,
        `| ID | Status | Summary | File |`,
        `| :--- | :--- | :--- | :--- |`,
        indexRow,
        ``,
      ].join("\n");

  const notePath = path.join(targetDir, fileName);
  await fs.writeFile(notePath, noteMarkdown, "utf8");
  await fs.writeFile(indexPath, nextIndex, "utf8");

  return {
    mode: "created",
    dnId,
    fileName,
    indexFileName,
    notePath,
    indexPath,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runScaffoldDesignNote(process.argv)
    .then((result) => console.log(JSON.stringify(result, null, 2)))
    .catch((error) => {
      console.error(`[design-note-draft ERROR] ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
    });
}
