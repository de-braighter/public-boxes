#!/usr/bin/env node
// Joins each acceptance criterion with the tests that name it and their results in this run.
// Usage: node tools/write-test-evidence.mjs <revision> <report or folder>...
// Writes evidence/test-evidence.md. Fails when a criterion of a finished specification has no passed test.
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const SPECIFICATIONS = "docs/specs";
const EVIDENCE = "evidence/test-evidence.md";
const REVISION_REGEX = /^[0-9a-f]{40}$/;
const TEST_CASE_REGEX = /<testcase\b((?:"[^"]*"|'[^']*'|[^>"'])*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g;
const CRITERION_REGEX = /\b([A-Z][A-Z0-9_]+-[1-9]\d*) (AC-\d+)\b/g;
const ENTITIES = { lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" };
const RESULTS = { passed: "passed", failed: "FAILED", skipped: "SKIPPED" };

const decode = (text) =>
  text.replaceAll(/&(?:(lt|gt|quot|apos|amp)|#(x[0-9a-f]+|\d+));/gi, (_, name, code) =>
    name ? ENTITIES[name] : String.fromCodePoint(code.startsWith("x") ? Number.parseInt(code.slice(1), 16) : Number(code)),
  );
/** Keeps a name from ending the cell of the table or starting a tag. */
const cell = (text) => text.replaceAll(/\s+/g, " ").replaceAll("\\", "\\\\").replaceAll("|", "\\|").replaceAll("<", "&lt;");

function listReports(place) {
  if (statSync(place).isFile()) return [place];
  return readdirSync(place, { recursive: true }).filter((name) => name.endsWith(".xml")).map((name) => path.join(place, name)).sort();
}

function readTests(report) {
  const text = readFileSync(report, "utf8").replaceAll(/<!\[CDATA\[[\s\S]*?\]\]>/g, "");
  return [...text.matchAll(TEST_CASE_REGEX)].map(([, attributes, body = ""]) => {
    const name = decode(/\bname=(?:"([^"]*)"|'([^']*)')/.exec(attributes)?.slice(1).find((value) => value !== undefined) ?? "");
    const result = /<(?:failure|error)\b/.test(body) ? RESULTS.failed : /<skipped\b/.test(body) ? RESULTS.skipped : RESULTS.passed;
    return { name, result, criteria: [...name.matchAll(CRITERION_REGEX)].map(([, issue, criterion]) => `${issue} ${criterion}`) };
  });
}

function readCriteria(fileName) {
  const text = readFileSync(`${SPECIFICATIONS}/${fileName}`, "utf8").replaceAll("\r\n", "\n");
  const field = (name) => new RegExp(`^${name}:[ \\t]*(\\S+)`, "m").exec(text)?.[1];
  return [...text.matchAll(/^### (AC-\d+): (.+)$/gm)].map(([, criterion, title]) => ({ key: `${field("issue")} ${criterion}`, title, status: field("status"), fileName }));
}

function judge(criterion, tests) {
  const matching = tests.filter(({ criteria }) => criteria.includes(criterion.key));
  const isProven = matching.length > 0 && matching.every(({ result }) => result === RESULTS.passed);
  return { ...criterion, matching, isMissing: criterion.status === "done" && !isProven };
}

function describeRow({ key, title, status, fileName, matching }) {
  const [issue, criterion] = key.split(" ");
  const names = matching.map(({ name, result }) => `${result}: ${cell(name)}`).join("<br>") || "none";
  return `| ${issue} | [${criterion}: ${cell(title)}](../${SPECIFICATIONS}/${fileName}) | ${status} | ${names} |`;
}

function writeEvidence(revision, reports) {
  const tests = reports.flatMap(readTests);
  if (tests.length === 0) throw new Error("The reports hold no test.");
  const fileNames = readdirSync(SPECIFICATIONS).filter((name) => /^[A-Z].*-\d+-.*\.md$/.test(name)).sort();
  const rows = fileNames.flatMap(readCriteria).map((criterion) => judge(criterion, tests));
  const count = (result) => tests.filter((test) => test.result === result).length;
  mkdirSync(path.dirname(EVIDENCE), { recursive: true });
  writeFileSync(EVIDENCE, [
    "# Test Evidence", "",
    `- **Revision:** ${revision}`,
    `- **Written:** ${new Date().toISOString()}`,
    `- **Tests:** ${count(RESULTS.passed)} passed, ${count(RESULTS.failed)} failed, ${count(RESULTS.skipped)} skipped, from ${reports.length} reports`, "",
    "| Issue | Criterion | Specification | Tests and results |", "| :--- | :--- | :--- | :--- |",
    ...rows.map(describeRow), "",
  ].join("\n"));
  const problems = rows.filter(({ isMissing }) => isMissing).map(({ key }) => `${key}: done, but not proven by a passed test.`);
  if (count(RESULTS.failed) > 0) problems.push(`${count(RESULTS.failed)} test(s) failed.`);
  return problems;
}

const [revision = "", ...places] = process.argv.slice(2);
try {
  if (!REVISION_REGEX.test(revision) || places.length === 0) throw new Error("Usage: node tools/write-test-evidence.mjs <revision> <report or folder>...");
  const problems = writeEvidence(revision, places.flatMap(listReports));
  console.log(`Wrote ${EVIDENCE}`);
  for (const problem of problems) console.error(problem);
  process.exitCode = problems.length === 0 ? 0 : 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
