#!/usr/bin/env node
// Lets an incident close only with its issue, a test and an entry in the runbook. Each alert needs an entry too.
// Usage: node tools/check-incidents.mjs
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const INCIDENTS = "docs/incidents";
const RUNBOOK = "docs/runbook";
const ALERTS = "operations/alerts.yaml";
const INCIDENT_NAME_REGEX = /^\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md$/;
const ISSUE_REGEX = /^[A-Z][A-Z0-9_]+-[1-9]\d*$/;
const TEST_FILE_REGEX = /(?:Tests?|IT)\.(?:java|kt)$|\.(?:spec|test)\.[cm]?[jt]sx?$/;
const IGNORED_FOLDERS = new Set(["node_modules", "target", "build", "dist", "out"]);
const INCIDENT_SECTIONS = ["What Happened", "Effect", "Cause", "What Changes"];
const RUNBOOK_SECTIONS = ["How to Notice", "First Steps", "Who Decides"];

const read = (file) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
const listMarkdown = (folder) => (existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith(".md") && name !== "README.md").sort() : []);

function listTestTexts(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(folder, entry.name);
    if (entry.isDirectory()) return entry.name.startsWith(".") || IGNORED_FOLDERS.has(entry.name) ? [] : listTestTexts(entryPath);
    return entry.isFile() && TEST_FILE_REGEX.test(entry.name) ? [read(entryPath)] : [];
  });
}

const readField = (text, name) => new RegExp(`^${name}:[ \\t]*(\\S.*)$`, "m").exec(/^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? "")?.[1].trim();

function findEmptySections(text, sections) {
  const bodies = new Map(text.split("\n## ").slice(1).map((block) => [block.split("\n")[0].trim(), block.split("\n").slice(1).join("").trim()]));
  return sections.filter((section) => !bodies.get(section)).map((section) => `"## ${section}" is missing or empty.`);
}

/** The path must stay inside the runbook, so that a link to any other file does not count. */
const isRunbookEntry = (file) => file !== undefined && path.posix.dirname(file) === RUNBOOK && existsSync(file);

function inspectClosed(text, issue, testTexts) {
  const problems = findEmptySections(text, INCIDENT_SECTIONS);
  if (Number.isNaN(Date.parse(readField(text, "ended") ?? ""))) problems.push('"ended" must say when it was over.');
  if (!isRunbookEntry(readField(text, "runbook"))) problems.push(`"runbook" must name a file in ${RUNBOOK}.`);
  if (!testTexts.some((testText) => new RegExp(`\\b${issue}\\b`).test(testText))) problems.push(`No test names ${issue}.`);
  return problems;
}

function inspectIncident(name, testTexts) {
  const text = read(`${INCIDENTS}/${name}`);
  const [issue = "", status] = [readField(text, "issue"), readField(text, "status")];
  const problems = [];
  if (!INCIDENT_NAME_REGEX.test(name)) problems.push('Name it by day and words, such as "2027-01-14-orders-refused.md".');
  if (!ISSUE_REGEX.test(issue)) problems.push('"issue" must be a key such as SHOP-204.');
  if (Number.isNaN(Date.parse(readField(text, "started") ?? ""))) problems.push('"started" must be a time such as 2027-01-14T09:12+01:00.');
  if (status !== "open" && status !== "closed") problems.push('"status" must be open or closed.');
  if (status === "closed") problems.push(...inspectClosed(text, issue, testTexts));
  else if (status === "open") console.log(`Still open: ${INCIDENTS}/${name}`);
  return problems.map((problem) => `${INCIDENTS}/${name}: ${problem}`);
}

const inspectRunbook = (name) => findEmptySections(read(`${RUNBOOK}/${name}`), RUNBOOK_SECTIONS).map((problem) => `${RUNBOOK}/${name}: ${problem}`);

function inspectAlerts() {
  if (!existsSync(ALERTS)) return [];
  const [, ...alerts] = read(ALERTS).split(/^\s*- uid: /m);
  return alerts
    .filter((alert) => !isRunbookEntry(/^\s*runbook: (\S+)$/m.exec(alert)?.[1]))
    .map((alert) => `${ALERTS}: ${alert.split("\n")[0].trim()} names no entry in ${RUNBOOK}.`);
}

const incidents = listMarkdown(INCIDENTS);
const testTexts = incidents.length > 0 ? listTestTexts(".") : [];
const problems = [...incidents.flatMap((name) => inspectIncident(name, testTexts)), ...listMarkdown(RUNBOOK).flatMap(inspectRunbook), ...inspectAlerts()];
for (const problem of problems) console.error(problem);
if (problems.length === 0) console.log(`[OK] Checked ${incidents.length} incident(s), the runbook and the alerts.`);
process.exitCode = problems.length === 0 ? 0 : 1;
