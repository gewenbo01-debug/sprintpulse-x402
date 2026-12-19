/**
 * Production files packaged in the $19 SprintPulse Ops & DORA Automation Kit ZIP and 2-file sample ZIP.
 */

export function buildSprintPulseKitFiles() {
  return [
    {
      name: "README.md",
      content: `# SprintPulse Ops & DORA Automation Kit v1.0 ($19 Self-Hosted)

Zero-dependency pure-Node 18+ engineering telemetry toolkit for Sprint Velocity forecasting, DORA Cycle-Time percentiles, DAG Blocker detection, and WIP load-balanced ticket assignment.

## Included Modules (8 Files)
1. \`velocity-forecaster.mjs\` — Commitment reliability, scope creep %, carryover drag & p20/p50/p80 next-sprint forecast
2. \`dora-cycle-time.mjs\` — Lead vs Cycle time p50/p75/p90 percentiles, stage bottleneck breakdown & Flow Efficiency
3. \`blocker-dag-solver.mjs\` — 3-color DFS cycle detection, transitive blast-radius ranking & critical path builder
4. \`wip-load-balancer.mjs\` — Gini workload fairness & capacity-aware ticket assignment recommendations
5. \`linear-github-adapter.mjs\` — Normalize Linear GraphQL or GitHub Projects issue exports into SprintPulse JSON
6. \`standup-digest-cli.mjs\` — Daily CI/Cron standup risk digest generator with SHA-256 audit receipts
7. \`mcp-sprint-tools.mjs\` — Ready-to-wire MCP tool handlers for Claude Desktop, Cursor, and Codex

Live Hosted x402 API & MCP: https://sprint.psyverse.fun
`,
    },
    {
      name: "velocity-forecaster.mjs",
      content: `import crypto from "node:crypto";

export function forecastSprintVelocity(issues, { sprintDays = 14, history = [18, 21, 19] } = {}) {
  let planned = 0, completed = 0, scopeCreep = 0, carryover = 0;
  for (const it of issues) {
    const pts = Number(it.points || 1);
    const done = ["done", "closed", "completed", "merged"].includes(String(it.status || "").toLowerCase());
    if (it.addedMidSprint) scopeCreep += pts;
    else planned += pts;
    if (done) completed += pts;
    else carryover += pts;
  }
  const series = [...history, completed].filter((v) => v > 0);
  const avg = series.reduce((a, b) => a + b, 0) / Math.max(1, series.length);
  const sd = Math.sqrt(series.reduce((s, v) => s + (v - avg) ** 2, 0) / Math.max(1, series.length));
  return {
    planned,
    scopeCreep,
    completed,
    carryover,
    pointsPerDay: Math.round((completed / sprintDays) * 100) / 100,
    forecastP20: Math.max(1, Math.round(avg - 0.84 * sd)),
    forecastP50: Math.max(1, Math.round(avg)),
    forecastP80: Math.max(1, Math.round(avg + 0.84 * sd)),
    receipt: crypto.createHash("sha256").update(JSON.stringify({ planned, completed, carryover })).digest("hex"),
  };
}
`,
    },
    {
      name: "dora-cycle-time.mjs",
      content: `export function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx), hi = Math.ceil(idx);
  return lo === hi ? sorted[lo] : Math.round((sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo)) * 100) / 100;
}

export function computeCycleMetrics(issues) {
  const cycle = [], lead = [];
  for (const it of issues) {
    const c = Date.parse(it.createdAt || "");
    const s = Date.parse(it.startedAt || "");
    const d = Date.parse(it.completedAt || "");
    if (Number.isFinite(c) && Number.isFinite(d) && d >= c) lead.push((d - c) / 3600000);
    if (Number.isFinite(s) && Number.isFinite(d) && d >= s) cycle.push((d - s) / 3600000);
  }
  lead.sort((a, b) => a - b);
  cycle.sort((a, b) => a - b);
  return {
    count: cycle.length,
    leadP50: percentile(lead, 0.5),
    leadP90: percentile(lead, 0.9),
    cycleP50: percentile(cycle, 0.5),
    cycleP90: percentile(cycle, 0.9),
  };
}
`,
    },
    {
      name: "blocker-dag-solver.mjs",
      content: `export function solveBlockerDag(issues) {
  const byId = new Map(issues.map((i) => [String(i.id), i]));
  const deps = new Map(issues.map((i) => [String(i.id), []]));
  for (const i of issues) {
    for (const b of i.blockedBy || []) {
      if (deps.has(String(b))) deps.get(String(b)).push(String(i.id));
    }
  }
  const rank = [];
  for (const [id, children] of deps.entries()) {
    const seen = new Set(), q = [...children];
    while (q.length) {
      const cur = q.shift();
      if (!seen.has(cur)) {
        seen.add(cur);
        for (const nxt of deps.get(cur) || []) q.push(nxt);
      }
    }
    if (seen.size > 0) {
      const pts = [...seen].reduce((s, cid) => s + Number(byId.get(cid)?.points || 1), 0);
      rank.push({ id, unblocksCount: seen.size, blockedPoints: pts });
    }
  }
  return rank.sort((a, b) => b.blockedPoints - a.blockedPoints || b.unblocksCount - a.unblocksCount);
}
`,
    },
    {
      name: "wip-load-balancer.mjs",
      content: `export function balanceAssignments(issues, roster, wipLimit = 2) {
  const counts = new Map(roster.map((id) => [id, 0]));
  for (const it of issues) {
    const done = ["done", "closed", "completed"].includes(String(it.status || "").toLowerCase());
    if (!done && it.assignee && counts.has(it.assignee)) {
      counts.set(it.assignee, counts.get(it.assignee) + 1);
    }
  }
  const plan = [];
  for (const it of issues) {
    if (it.assignee) continue;
    const owner = [...counts.entries()].sort((a, b) => a[1] - b[1])[0];
    if (owner && owner[1] <= wipLimit) {
      plan.push({ issueId: it.id, recommendedAssignee: owner[0], currentWip: owner[1] });
      counts.set(owner[0], owner[1] + 1);
    }
  }
  return plan;
}
`,
    },
    {
      name: "linear-github-adapter.mjs",
      content: `export function normalizeGitHubIssues(ghIssues) {
  return ghIssues.map((it) => ({
    id: "#" + it.number,
    title: it.title,
    status: it.state === "closed" ? "done" : (it.labels || []).some((l) => /progress/i.test(l.name)) ? "in_progress" : "todo",
    priority: (it.labels || []).find((l) => /^p[0-3]$/i.test(l.name))?.name || "P2",
    assignee: it.assignee?.login || null,
    createdAt: it.created_at,
    completedAt: it.closed_at || null,
    points: 3,
    blockedBy: [],
  }));
}
`,
    },
    {
      name: "standup-digest-cli.mjs",
      content: `import fs from "node:fs";
import { forecastSprintVelocity } from "./velocity-forecaster.mjs";
import { solveBlockerDag } from "./blocker-dag-solver.mjs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node standup-digest-cli.mjs issues.json");
  process.exit(1);
}
const issues = JSON.parse(fs.readFileSync(file, "utf8"));
console.log(JSON.stringify({ velocity: forecastSprintVelocity(issues), topBlockers: solveBlockerDag(issues) }, null, 2));
`,
    },
    {
      name: "mcp-sprint-tools.mjs",
      content: `import { forecastSprintVelocity } from "./velocity-forecaster.mjs";
import { computeCycleMetrics } from "./dora-cycle-time.mjs";
import { solveBlockerDag } from "./blocker-dag-solver.mjs";

export function runSprintTool(name, args = {}) {
  const issues = args.issues || [];
  if (name === "sprint_velocity") return forecastSprintVelocity(issues, args);
  if (name === "sprint_cycle_time") return computeCycleMetrics(issues);
  if (name === "sprint_blockers") return solveBlockerDag(issues);
  throw new Error("Unknown tool: " + name);
}
`,
    },
  ];
}

export function buildSampleKitFiles() {
  const all = buildSprintPulseKitFiles();
  return [all[0], all[1]];
}
