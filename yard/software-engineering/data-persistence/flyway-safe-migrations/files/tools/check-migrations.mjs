#!/usr/bin/env node
// Checks the Flyway migrations: none that main holds has changed, each new one comes last, and none blocks a table.
// Usage: node tools/check-migrations.mjs [base revision, such as origin/main]. Without one, only names are checked.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const MIGRATION_FOLDER = "backend/src/main/resources/db/migration";
const SQUAWK_PACKAGE = "squawk-cli@2.77.0";
const VERSIONED_NAME_REGEX = /^V(\d+)__[a-z0-9_]+\.sql$/;
const [baseRevision = ""] = process.argv.slice(2);

function run(command, args) {
  const isWindowsScript = process.platform === "win32" && command === "npx";
  return spawnSync(command, args, { encoding: "utf8", shell: isWindowsScript });
}

function readFromGit(...args) {
  const { status, stdout, stderr } = run("git", args);
  if (status !== 0) throw new Error(`git ${args[0]} failed: ${stderr}`);
  return stdout.split("\0").filter(Boolean);
}

const versionOf = (name) => Number(VERSIONED_NAME_REGEX.exec(name)?.[1]);

function findNameProblems(names) {
  const wrong = names.filter((name) => !VERSIONED_NAME_REGEX.test(name));
  const twice = names.filter((name) => names.some((other) => other !== name && versionOf(other) === versionOf(name)));
  return [
    ...wrong.map((name) => `${name}: name it like V7__add_customer_note.sql.`),
    ...twice.map((name) => `${name}: another migration has this version. Take the next free one.`),
  ];
}

function findHistoryProblems(names) {
  const namesOnBase = readFromGit("ls-tree", "-z", "--name-only", baseRevision, `${MIGRATION_FOLDER}/`).map((file) =>
    path.posix.basename(file),
  );
  const changed = readFromGit("diff", "-z", "--name-only", "--no-renames", "--diff-filter=MD", baseRevision, "--", MIGRATION_FOLDER);
  const highestVersion = Math.max(0, ...namesOnBase.map(versionOf));
  const added = names.filter((name) => !namesOnBase.includes(name));
  const problems = [
    ...changed.map((file) => `${path.posix.basename(file)}: it may have run already. Restore it and write a new migration.`),
    ...added
      .filter((name) => versionOf(name) <= highestVersion)
      .map((name) => `${name}: its version must be above ${highestVersion}, the highest one on ${baseRevision}.`),
  ];
  return { added, problems };
}

/** Squawk prints what each statement blocks and how to write it instead. */
function findBlockingStatements(names) {
  if (names.length === 0) return [];
  const files = names.map((name) => `${MIGRATION_FOLDER}/${name}`);
  const { status, stdout, stderr } = run("npx", ["--yes", SQUAWK_PACKAGE, "--config", "tools/squawk.toml", ...files]);
  if (status === 0) return [];
  return [stdout || stderr, "A new migration blocks a table or breaks the running release. See above."];
}

const names = fs.readdirSync(MIGRATION_FOLDER).sort();
const history = baseRevision ? findHistoryProblems(names) : { added: [], problems: [] };
const problems = [...findNameProblems(names), ...history.problems, ...findBlockingStatements(history.added)];
for (const problem of problems) console.error(problem);
if (problems.length === 0) console.log(`Migrations are safe: ${names.length} in total, ${history.added.length} new.`);
process.exitCode = problems.length === 0 ? 0 : 1;
