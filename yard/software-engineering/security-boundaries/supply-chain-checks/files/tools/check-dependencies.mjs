#!/usr/bin/env node
// Compares every library, also those that others bring along, with the known weaknesses at osv.dev.
// Usage: node tools/check-dependencies.mjs   (osv-scanner must be on the PATH)
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const EXCEPTIONS = "tools/osv-scanner.toml";
const LISTS = ["backend/pom.xml", "frontend/package-lock.json"];
const LONGEST_EXCEPTION_DAYS = 90;
const MILLISECONDS_PER_DAY = 86_400_000;

function findExceptionProblems(text, now) {
  const [, ...entries] = text.replaceAll(/^\s*#.*$/gm, "").split("[[IgnoredVulns]]");
  return entries.flatMap((entry) => {
    const id = /^id\s*=\s*"([^"]+)"/m.exec(entry)?.[1] ?? "an entry without id";
    const end = Date.parse(/^ignoreUntil\s*=\s*(\d{4}-\d{2}-\d{2})/m.exec(entry)?.[1] ?? "");
    const problems = [];
    if (Number.isNaN(end)) problems.push(`${id}: name its end, such as ignoreUntil = 2027-01-31`);
    else if (end > now + LONGEST_EXCEPTION_DAYS * MILLISECONDS_PER_DAY) problems.push(`${id}: its end must lie within ${LONGEST_EXCEPTION_DAYS} days`);
    if (!/^reason\s*=\s*"[^"]*\S[^"]*"/m.test(entry)) problems.push(`${id}: name the reason and the issue`);
    return problems;
  });
}

function runScanner() {
  const lists = LISTS.filter((list) => existsSync(list));
  if (lists.length === 0) throw new Error(`Found none of: ${LISTS.join(", ")}`);
  // "native" asks the Maven repository, so osv.dev is the only other service that learns which libraries are in use.
  const args = ["scan", "source", "--config", EXCEPTIONS, "--data-source", "native", ...lists.flatMap((list) => ["--lockfile", list])];
  const { status, error } = spawnSync("osv-scanner", args, { stdio: "inherit" });
  if (error) throw new Error("osv-scanner did not start. Install it from https://github.com/google/osv-scanner/releases");
  return status ?? 1;
}

const problems = findExceptionProblems(readFileSync(EXCEPTIONS, "utf8"), Date.now());
if (problems.length > 0) {
  console.error([`${EXCEPTIONS}:`, ...problems].join("\n"));
  process.exitCode = 1;
} else {
  // Any other exit code than 0 fails the check, also when the list of weaknesses was not reachable.
  process.exitCode = runScanner();
}
