#!/usr/bin/env node
import fs from "node:fs";
import readline from "node:readline";
import { handleMcpRequest } from "../src/mcp.js";
import {
  analyzeBlockersAndAssign,
  analyzeCycleTime,
  analyzeSprintVelocity,
  getSampleBlockers,
  getSampleCycleTime,
  getSampleVelocity,
} from "../src/sprintEngine.js";

const args = process.argv.slice(2);

function getArg(flag, fallback = null) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--")) return args[idx + 1];
  return fallback;
}

function loadIssuesFromFile(filePath) {
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
  return Array.isArray(raw) ? { issues: raw } : raw;
}

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const reply = await handleMcpRequest(rpc);
      if (reply !== null) process.stdout.write(`${JSON.stringify(reply)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.includes("--velocity")) {
  const file = getArg("--velocity");
  if (!file || args.includes("--sample")) {
    console.log(JSON.stringify(getSampleVelocity(), null, 2));
  } else {
    console.log(JSON.stringify(analyzeSprintVelocity(loadIssuesFromFile(file)), null, 2));
  }
} else if (args.includes("--cycle")) {
  const file = getArg("--cycle");
  if (!file || args.includes("--sample")) {
    console.log(JSON.stringify(getSampleCycleTime(), null, 2));
  } else {
    console.log(JSON.stringify(analyzeCycleTime(loadIssuesFromFile(file)), null, 2));
  }
} else if (args.includes("--blockers")) {
  const file = getArg("--blockers");
  if (!file || args.includes("--sample")) {
    console.log(JSON.stringify(getSampleBlockers(), null, 2));
  } else {
    console.log(JSON.stringify(analyzeBlockersAndAssign(loadIssuesFromFile(file)), null, 2));
  }
} else {
  console.log(`SprintPulse x402 CLI (https://sprint.psyverse.fun)
Usage:
  sprintpulse-x402 --stdio
  sprintpulse-x402 --velocity [issues.json|--sample]
  sprintpulse-x402 --cycle [issues.json|--sample]
  sprintpulse-x402 --blockers [issues.json|--sample]`);
}
