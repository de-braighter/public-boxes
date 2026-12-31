#!/usr/bin/env node
// Keeps the tests of an Angular project honest: none is switched off, runs alone, or waits by the clock.
import fs from "node:fs";
import path from "node:path";

const TEST_FOLDERS = ["src", "e2e"];
const TEST_FILE_REGEX = /\.spec\.ts$/;
const COMMENT_REGEX = /\/\*[\s\S]*?\*\/|(?<![:'"`])\/\/.*$/gm;
const FORBIDDEN_CALLS = [
  { regex: /\b(?:test|it|describe)(?:\.\w+)*\.(?:skip|fixme|todo|skipIf|runIf)\b|\bx(?:it|describe|test)\s*\(/g, reason: "switches a test off" },
  { regex: /\b(?:test|it|describe)(?:\.\w+)*\.only\b|\bf(?:it|describe)\s*\(/g, reason: "leaves out all other tests" },
  { regex: /\bwaitForTimeout\s*\(|\bsetTimeout\s*\(/g, reason: "waits by the clock" },
];

function listTestFiles(folder) {
  if (!fs.existsSync(folder)) return [];
  return fs
    .readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && TEST_FILE_REGEX.test(entry.name))
    .map((entry) => path.join(entry.parentPath, entry.name));
}

/** Blanks comments but keeps their line breaks, so that line numbers stay right. */
const withoutComments = (text) => text.replace(COMMENT_REGEX, (comment) => comment.replace(/[^\n]/g, " "));

function findProblems(text) {
  const code = withoutComments(text);
  return FORBIDDEN_CALLS.flatMap(({ regex, reason }) =>
    [...code.matchAll(regex)].map((match) => ({
      line: code.slice(0, match.index).split("\n").length,
      message: `"${match[0].replace(/\s*\($/, "")}" ${reason}.`,
    })),
  );
}

const projectDir = path.resolve(process.argv[2] ?? ".");
const testFiles = TEST_FOLDERS.flatMap((folder) => listTestFiles(path.join(projectDir, folder))).sort();
const problems = testFiles.flatMap((file) =>
  findProblems(fs.readFileSync(file, "utf8")).map(
    ({ line, message }) => `${path.relative(projectDir, file).replaceAll(path.sep, "/")}:${line}: ${message}`,
  ),
);
console.log(problems.length === 0 ? `The rules for tests hold in ${testFiles.length} file(s).` : problems.join("\n"));
process.exitCode = problems.length === 0 ? 0 : 1;
