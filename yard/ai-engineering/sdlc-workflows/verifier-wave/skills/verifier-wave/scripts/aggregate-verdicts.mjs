#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_GATES = ["build-test", "reviewer", "architecture", "quality"];

export function aggregateGateVerdicts(gateResults, metadata = {}) {
  const repo = metadata.repo ?? "repository";
  const branch = metadata.branch ?? "HEAD";
  const byGate = new Map(gateResults.map((entry) => [entry.gate, entry]));

  const missingGates = EXPECTED_GATES.filter((gate) => !byGate.has(gate));
  const inconclusiveGates = [];
  const blockingFindings = [];

  for (const entry of gateResults) {
    if (entry.status === "INCONCLUSIVE") {
      inconclusiveGates.push(entry.gate);
    }
    const findings = Array.isArray(entry.findings) ? entry.findings : [];
    for (const finding of findings) {
      if (finding.severity === "BLOCK") {
        blockingFindings.push({ gate: entry.gate, ...finding });
      }
    }
    if (entry.status === "BLOCK" && !findings.some((item) => item.severity === "BLOCK")) {
      blockingFindings.push({
        gate: entry.gate,
        severity: "BLOCK",
        file: repo,
        line: 1,
        note: `Gate "${entry.gate}" reported status BLOCK.`,
      });
    }
  }

  const verdict =
    blockingFindings.length > 0 || missingGates.length > 0 ? "BLOCK" : "PASS";
  const annotation =
    inconclusiveGates.length > 0
      ? ` (${inconclusiveGates.join(", ")} inconclusive)`
      : "";

  const lines = [
    `# VERDICT: ${verdict}${annotation} — ${repo} (${branch})`,
    ``,
  ];
  if (missingGates.length > 0) {
    lines.push(`- **Missing Gates:** ${missingGates.join(", ")}`, ``);
  }
  for (const gateName of EXPECTED_GATES) {
    const gateEntry = byGate.get(gateName);
    if (!gateEntry) continue;
    lines.push(`## Gate: ${gateName} (${gateEntry.status})`);
    const findings = Array.isArray(gateEntry.findings) ? gateEntry.findings : [];
    if (findings.length === 0) {
      lines.push(`- No findings.`, ``);
    } else {
      for (const item of findings) {
        lines.push(`- **[${item.severity}]** \`${item.file}:${item.line ?? 1}\` — ${item.note}`);
      }
      lines.push(``);
    }
  }

  return {
    verdict,
    repo,
    branch,
    missingGates,
    inconclusiveGates,
    blockingCount: blockingFindings.length,
    markdown: `${lines.join("\n").trimEnd()}\n`,
  };
}

function parseCliArgs(argv) {
  const args = {};
  for (let idx = 2; idx < argv.length; idx++) {
    const token = argv[idx];
    if (token.startsWith("--") && argv[idx + 1] !== undefined) {
      args[token.slice(2)] = argv[++idx];
    }
  }
  return args;
}

export async function runAggregateVerdictsCli(argv, cwd = process.cwd()) {
  const args = parseCliArgs(argv);
  if (!args.input) {
    throw new Error("Provide --input <verdicts.json>.");
  }
  const rawJson = await fs.readFile(path.resolve(cwd, args.input), "utf8");
  const parsed = JSON.parse(rawJson);
  if (!Array.isArray(parsed)) {
    throw new Error("Input JSON must be an array of gate verdict objects.");
  }
  return aggregateGateVerdicts(parsed, {
    repo: args.repo,
    branch: args.branch,
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runAggregateVerdictsCli(process.argv)
    .then((report) => {
      console.log(JSON.stringify(report, null, 2));
      if (report.verdict === "BLOCK") process.exitCode = 1;
    })
    .catch((error) => {
      console.error(`[verifier-wave ERROR] ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
    });
}
