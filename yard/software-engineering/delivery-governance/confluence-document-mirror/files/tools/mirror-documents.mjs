#!/usr/bin/env node
// Mirrors the Markdown files of docs/ to Confluence Cloud, never the other way.
//   node tools/mirror-documents.mjs check               converts all files without a connection
//   node tools/mirror-documents.mjs publish [revision]  updates the pages, and names those without a file since the revision
//   node tools/mirror-documents.mjs overwrite           the same, and replaces changes made by hand in Confluence
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const DOCUMENTS = "docs";
const CONVERTER_IMAGE = "leventehunyadi/md2conf:0.6.7-mermaid@sha256:0a9c2215cc3f5d7266517afb5f19f53f95f415a0de4a171faa36df43d8638924";
const CONNECTION = ["CONFLUENCE_DOMAIN", "CONFLUENCE_SPACE_KEY", "CONFLUENCE_USER_NAME", "CONFLUENCE_API_KEY"];
const OPTIONAL_CONNECTION = ["CONFLUENCE_API_URL"];
const PAGE_OPTIONS = ["--skip-title-heading", "--force-valid-url"];
// Without --skip-update, the converter writes page ids into the files.
const PUBLISH_OPTIONS = ["--skip-update", "--comments", "keep"];
const EDITED_PAGE_REGEX = /Page with ID (\d+) has been edited since last synchronized: (.*)$/gm;
const NO_REVISION_REGEX = /^0*$/;
const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: MAX_OUTPUT_BYTES });

/** Returns the title of each document at a revision, by its path. */
function readTitles(revision) {
  const files = git("ls-tree", "-r", "-z", "--name-only", revision, "--", DOCUMENTS).split("\0");
  return new Map(
    files
      .filter((file) => file.endsWith(".md"))
      .map((file) => [file, /^# (.+)$/m.exec(git("show", `${revision}:${file}`))?.[1].trim() ?? file]),
  );
}

/** Lists the documents whose page has no file any more, because the file went or its title changed. */
function listLeftPages(revision) {
  const titles = new Set(readTitles("HEAD").values());
  return [...readTitles(revision)].filter(([, title]) => !titles.has(title));
}

function runConverter({ folder, mountMode, args, env = [] }) {
  const { status, error, stdout, stderr } = spawnSync(
    "docker",
    [
      "run", "--rm", "--network", args.includes("--local") ? "none" : "host",
      ...(process.getuid ? ["--user", `${process.getuid()}:${process.getgid()}`] : []),
      // Docker reads the values from the environment, so that no secret stands in the command.
      ...env.flatMap((name) => ["--env", name]),
      "--volume", `${path.resolve(folder)}:/data/${DOCUMENTS}:${mountMode}`,
      CONVERTER_IMAGE, DOCUMENTS, ...PAGE_OPTIONS, ...args,
    ],
    { encoding: "utf8", maxBuffer: MAX_OUTPUT_BYTES },
  );
  if (error) throw error;
  process.stdout.write(`${stdout}${stderr}`);
  return { exitCode: status ?? 1, output: `${stdout}${stderr}` };
}

function check() {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), "documents-"));
  try {
    fs.cpSync(DOCUMENTS, copy, { recursive: true });
    const args = ["--local", "--domain", "example.atlassian.net", "--space", "CHECK"];
    return runConverter({ folder: copy, mountMode: "rw", args }).exitCode;
  } finally {
    fs.rmSync(copy, { recursive: true, force: true });
  }
}

/** Shows a line in the log of the run and on its summary page. */
function report(level, line) {
  console.log(process.env.GITHUB_ACTIONS ? `::${level}::${line}` : `${level}: ${line}`);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- ${line}\n`);
}

function publish({ revision, keepsHandChanges }) {
  const missing = [...CONNECTION, "CONFLUENCE_ROOT_PAGE", "GITHUB_REPOSITORY"].filter((name) => !process.env[name]);
  if (missing.length > 0) throw new Error(`Set ${missing.join(", ")}.`);
  const source = `https://github.com/${process.env.GITHUB_REPOSITORY}`;
  const notice = `This page mirrors a file in GitHub. [Edit it there](${source}/edit/main/${DOCUMENTS}/%{filepath}), changes here are not kept.`;
  const args = [
    "--root-page", process.env.CONFLUENCE_ROOT_PAGE, "--generated-by", notice,
    "--version-message", `${source}/commit/${git("rev-parse", "HEAD").trim()}`, ...PUBLISH_OPTIONS,
    keepsHandChanges ? "--no-overwrite" : "--overwrite",
  ];
  const env = [...CONNECTION, ...OPTIONAL_CONNECTION.filter((name) => process.env[name])];
  const { exitCode, output } = runConverter({ folder: DOCUMENTS, mountMode: "ro", args, env });
  if (revision && !NO_REVISION_REGEX.test(revision)) {
    for (const [file, title] of listLeftPages(revision)) {
      report("warning", `The page "${title}" of ${file} has no file any more. Archive it in Confluence.`);
    }
  }
  const editedPages = keepsHandChanges ? [...output.matchAll(EDITED_PAGE_REGEX)] : [];
  for (const [, id, title] of editedPages) {
    report("error", `The page "${title}" (${id}) was changed in Confluence and was not updated. Bring the change to GitHub, then run the workflow with overwrite.`);
  }
  return exitCode || (editedPages.length > 0 ? 1 : 0);
}

const [command, revision] = process.argv.slice(2);
const commands = {
  check,
  publish: () => publish({ revision, keepsHandChanges: true }),
  overwrite: () => publish({ revision, keepsHandChanges: false }),
};
if (!Object.hasOwn(commands, command ?? "")) throw new Error("Name a command: check, publish or overwrite.");
process.exitCode = commands[command]();
