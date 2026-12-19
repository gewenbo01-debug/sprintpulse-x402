/**
 * Deterministic Sprint Velocity, DORA Cycle-Time & Dependency Blocker Graph Engine.
 * Zero external dependencies — pure Node 18+ (node:crypto).
 */

import crypto from "node:crypto";

const DONE_STATUSES = new Set(["done", "closed", "completed", "merged", "resolved", "shipped"]);
const ACTIVE_STATUSES = new Set(["in_progress", "in-progress", "active", "review", "in_review", "qa", "testing", "blocked"]);
const BLOCKED_STATUSES = new Set(["blocked", "on_hold", "waiting"]);
const PRIORITY_WEIGHT = { p0: 40, urgent: 40, critical: 40, p1: 25, high: 25, p2: 12, medium: 12, p3: 5, low: 5 };

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function normStatus(s) {
  return String(s || "todo").trim().toLowerCase().replace(/\s+/g, "_");
}

function normPriority(p) {
  return String(p || "p2").trim().toLowerCase();
}

function toMs(val) {
  if (!val) return null;
  const t = typeof val === "number" ? val : Date.parse(String(val));
  return Number.isFinite(t) ? t : null;
}

function percentile(sortedAsc, p) {
  if (!sortedAsc.length) return 0;
  const idx = (sortedAsc.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return round2(sortedAsc[lo]);
  return round2(sortedAsc[lo] + (sortedAsc[hi] - sortedAsc[lo]) * (idx - lo));
}

function mean(arr) {
  if (!arr.length) return 0;
  return round2(arr.reduce((a, b) => a + b, 0) / arr.length);
}

function stdDev(arr) {
  if (arr.length < 2) return 0;
  const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
  const variance = arr.reduce((s, x) => s + (x - avg) ** 2, 0) / arr.length;
  return round2(Math.sqrt(variance));
}

function computeGini(values) {
  const arr = values.filter((v) => v >= 0).sort((a, b) => a - b);
  const n = arr.length;
  if (!n) return 0;
  const sum = arr.reduce((a, b) => a + b, 0);
  if (sum === 0) return 0;
  let weighted = 0;
  for (let i = 0; i < n; i++) {
    weighted += (2 * (i + 1) - n - 1) * arr[i];
  }
  return round2(weighted / (n * sum));
}

function sha256Receipt(payload) {
  return crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

export function getCalibratedSampleIssues() {
  return [
    {
      id: "ENG-101",
      title: "Base USDC x402 facilitator retry guard",
      points: 5,
      status: "done",
      priority: "P0",
      assignee: "alice",
      createdAt: "2026-12-01T09:00:00Z",
      startedAt: "2026-12-02T10:00:00Z",
      reviewAt: "2026-12-03T14:00:00Z",
      completedAt: "2026-12-04T11:00:00Z",
      blockedBy: [],
      addedMidSprint: false,
      hoursInCurrentState: 0,
    },
    {
      id: "ENG-102",
      title: "Migrate webhook HMAC timestamp window",
      points: 3,
      status: "done",
      priority: "P1",
      assignee: "bob",
      createdAt: "2026-12-01T10:00:00Z",
      startedAt: "2026-12-02T13:00:00Z",
      reviewAt: "2026-12-03T10:00:00Z",
      completedAt: "2026-12-05T16:00:00Z",
      blockedBy: ["ENG-101"],
      addedMidSprint: false,
      hoursInCurrentState: 0,
    },
    {
      id: "ENG-103",
      title: "Zero-dep OpenAPI 3.1 schema generator",
      points: 5,
      status: "done",
      priority: "P1",
      assignee: "alice",
      createdAt: "2026-12-02T08:00:00Z",
      startedAt: "2026-12-04T09:00:00Z",
      reviewAt: "2026-12-05T11:00:00Z",
      completedAt: "2026-12-08T15:00:00Z",
      blockedBy: [],
      addedMidSprint: false,
      hoursInCurrentState: 0,
    },
    {
      id: "ENG-104",
      title: "Postgres connection pool timeout under spike",
      points: 5,
      status: "in_review",
      priority: "P0",
      assignee: "bob",
      createdAt: "2026-12-03T11:00:00Z",
      startedAt: "2026-12-05T09:00:00Z",
      reviewAt: "2026-12-07T16:00:00Z",
      completedAt: null,
      blockedBy: [],
      addedMidSprint: false,
      hoursInCurrentState: 62,
    },
    {
      id: "ENG-105",
      title: "Emergency hotfix: Stripe webhook idempotency key",
      points: 3,
      status: "done",
      priority: "P0",
      assignee: "carol",
      createdAt: "2026-12-06T12:00:00Z",
      startedAt: "2026-12-06T13:00:00Z",
      reviewAt: "2026-12-06T17:00:00Z",
      completedAt: "2026-12-07T10:00:00Z",
      blockedBy: [],
      addedMidSprint: true,
      hoursInCurrentState: 0,
    },
    {
      id: "ENG-106",
      title: "Multi-tenant rate limit Redis fallback",
      points: 8,
      status: "in_progress",
      priority: "P1",
      assignee: "bob",
      createdAt: "2026-12-04T09:00:00Z",
      startedAt: "2026-12-07T10:00:00Z",
      reviewAt: null,
      completedAt: null,
      blockedBy: ["ENG-104"],
      addedMidSprint: false,
      hoursInCurrentState: 54,
    },
    {
      id: "ENG-107",
      title: "Ship settlement CSV export for finance",
      points: 3,
      status: "blocked",
      priority: "P1",
      assignee: "bob",
      createdAt: "2026-12-05T10:00:00Z",
      startedAt: "2026-12-08T09:00:00Z",
      reviewAt: null,
      completedAt: null,
      blockedBy: ["ENG-106"],
      addedMidSprint: false,
      hoursInCurrentState: 48,
    },
    {
      id: "ENG-108",
      title: "Add Playwright smoke test for billing modal",
      points: 2,
      status: "todo",
      priority: "P0",
      assignee: null,
      createdAt: "2026-12-09T08:00:00Z",
      startedAt: null,
      reviewAt: null,
      completedAt: null,
      blockedBy: [],
      addedMidSprint: true,
      hoursInCurrentState: 36,
    },
    {
      id: "ENG-109",
      title: "Audit third-party SDK transitive licenses",
      points: 2,
      status: "todo",
      priority: "P2",
      assignee: null,
      createdAt: "2026-12-09T09:00:00Z",
      startedAt: null,
      reviewAt: null,
      completedAt: null,
      blockedBy: ["ENG-104"],
      addedMidSprint: false,
      hoursInCurrentState: 30,
    },
  ];
}

export function getCalibratedEngineers() {
  return [
    { id: "alice", wipLimit: 2, skills: ["backend", "payments", "openapi"] },
    { id: "bob", wipLimit: 2, skills: ["infra", "postgres", "redis"] },
    { id: "carol", wipLimit: 2, skills: ["payments", "frontend", "testing"] },
  ];
}

export function validateSprintInput(input) {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Request payload must be a JSON object." };
  }
  if (input.sample === true) return { ok: true };
  if (!Array.isArray(input.issues) || input.issues.length === 0) {
    return {
      ok: false,
      error: "Provide non-empty 'issues' array (up to 500 items) or set 'sample': true.",
    };
  }
  if (input.issues.length > 500) {
    return { ok: false, error: "Maximum 500 issues per request." };
  }
  return { ok: true };
}

export function analyzeSprintVelocity(input = {}) {
  const useSample = input.sample === true || (!Array.isArray(input.issues) && !input.strict);
  const issues = useSample ? getCalibratedSampleIssues() : input.issues;
  const sprintDays = Math.max(1, Math.min(60, Number(input.sprintDays) || 14));
  const history = Array.isArray(input.historyVelocities) && input.historyVelocities.length
    ? input.historyVelocities.map((v) => Number(v)).filter((v) => Number.isFinite(v) && v >= 0)
    : [18, 21, 17, 20];

  let plannedPoints = 0;
  let completedPoints = 0;
  let scopeCreepPoints = 0;
  let completedCount = 0;
  let activeCount = 0;
  let todoCount = 0;
  let carryoverPoints = 0;
  let doneEarly = 0;
  let doneLate = 0;

  const timestamps = issues
    .flatMap((i) => [toMs(i.createdAt), toMs(i.startedAt), toMs(i.completedAt)])
    .filter((t) => t !== null);
  const sprintStartMs = toMs(input.sprintStart) || (timestamps.length ? Math.min(...timestamps) : Date.now() - sprintDays * 86400_000);
  const sprintEndMs = sprintStartMs + sprintDays * 86400_000;
  const midSprintMs = sprintStartMs + (sprintDays * 86400_000) / 2;

  for (const raw of issues) {
    const pts = Math.max(0, Number(raw.points ?? raw.estimate ?? 1) || 0);
    const st = normStatus(raw.status);
    const addedMid = Boolean(raw.addedMidSprint);
    if (addedMid) scopeCreepPoints += pts;
    else plannedPoints += pts;

    if (DONE_STATUSES.has(st)) {
      completedPoints += pts;
      completedCount += 1;
      const compMs = toMs(raw.completedAt);
      if (compMs !== null) {
        if (compMs <= midSprintMs) doneEarly += pts;
        else doneLate += pts;
      }
    } else {
      carryoverPoints += pts;
      if (ACTIVE_STATUSES.has(st)) activeCount += 1;
      else todoCount += 1;
    }
  }

  const effectivePlanned = Number(input.plannedPoints) > 0 ? Number(input.plannedPoints) : plannedPoints;
  const totalCommitted = effectivePlanned + scopeCreepPoints;
  const commitmentReliabilityPct = effectivePlanned > 0 ? round2(Math.min(150, (completedPoints / effectivePlanned) * 100)) : 0;
  const scopeCreepPct = effectivePlanned > 0 ? round2((scopeCreepPoints / effectivePlanned) * 100) : 0;
  const pointsPerDay = round2(completedPoints / sprintDays);
  const issuesPerDay = round2(completedCount / sprintDays);

  const combinedHist = [...history, completedPoints].filter((v) => v > 0);
  const avgVel = mean(combinedHist);
  const sdVel = stdDev(combinedHist);
  const forecast = {
    conservativeP20Points: Math.max(1, Math.round(avgVel - 0.84 * sdVel)),
    targetP50Points: Math.max(1, Math.round(avgVel)),
    stretchP80Points: Math.max(1, Math.round(avgVel + 0.84 * sdVel)),
    recommendedNewScopePoints: Math.max(0, Math.round(avgVel) - Math.round(carryoverPoints)),
  };

  const riskFlags = [];
  if (commitmentReliabilityPct < 70) riskFlags.push("OVERCOMMITTED_PLAN");
  if (scopeCreepPct > 15) riskFlags.push("HIGH_SCOPE_CREEP");
  if (carryoverPoints > completedPoints * 0.6) riskFlags.push("HEAVY_CARRYOVER_DRAG");
  if (completedPoints > 0 && doneLate > completedPoints * 0.75) riskFlags.push("END_LOADED_CLOSURES");

  let score = 100;
  if (commitmentReliabilityPct < 85) score -= Math.min(30, Math.round((85 - commitmentReliabilityPct) * 0.8));
  if (scopeCreepPct > 10) score -= Math.min(25, Math.round((scopeCreepPct - 10) * 0.8));
  if (riskFlags.includes("HEAVY_CARRYOVER_DRAG")) score -= 15;
  if (riskFlags.includes("END_LOADED_CLOSURES")) score -= 10;
  score = Math.max(0, Math.min(100, score));
  const grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : score >= 45 ? "D" : "F";

  const result = {
    ok: true,
    service: "sprintpulse-x402",
    metric: "sprint-velocity",
    source: useSample ? "calibrated-sample" : "custom-issues",
    sprintDays,
    sprintWindow: {
      startIso: new Date(sprintStartMs).toISOString(),
      endIso: new Date(sprintEndMs).toISOString(),
    },
    counts: {
      totalIssues: issues.length,
      done: completedCount,
      inProgressOrReview: activeCount,
      todo: todoCount,
    },
    points: {
      planned: round2(effectivePlanned),
      scopeCreepAdded: round2(scopeCreepPoints),
      totalCommitted: round2(totalCommitted),
      completed: round2(completedPoints),
      carryoverRemaining: round2(carryoverPoints),
    },
    rates: {
      commitmentReliabilityPct,
      scopeCreepPct,
      pointsPerDay,
      issuesPerDay,
    },
    historicalVelocities: combinedHist,
    nextSprintForecast: forecast,
    healthScore: score,
    grade,
    riskFlags,
  };
  result.auditReceipt = sha256Receipt({
    metric: result.metric,
    counts: result.counts,
    points: result.points,
    healthScore: result.healthScore,
  });
  return result;
}

export function analyzeCycleTime(input = {}) {
  const useSample = input.sample === true || (!Array.isArray(input.issues) && !input.strict);
  const issues = useSample ? getCalibratedSampleIssues() : input.issues;
  const wipLimit = Math.max(1, Math.min(20, Number(input.wipLimitPerEngineer) || 2));

  const leadHours = [];
  const cycleHours = [];
  const queueHours = [];
  const codingHours = [];
  const reviewHours = [];
  const activeWipByAssignee = new Map();

  for (const raw of issues) {
    const st = normStatus(raw.status);
    const c = toMs(raw.createdAt);
    const s = toMs(raw.startedAt);
    const r = toMs(raw.reviewAt);
    const d = toMs(raw.completedAt);

    if (DONE_STATUSES.has(st)) {
      if (c !== null && d !== null && d >= c) leadHours.push((d - c) / 3600_000);
      if (s !== null && d !== null && d >= s) cycleHours.push((d - s) / 3600_000);
      if (c !== null && s !== null && s >= c) queueHours.push((s - c) / 3600_000);
      if (s !== null && r !== null && r >= s) codingHours.push((r - s) / 3600_000);
      else if (s !== null && d !== null && d >= s) codingHours.push((d - s) / 3600_000);
      if (r !== null && d !== null && d >= r) reviewHours.push((d - r) / 3600_000);
    } else if (ACTIVE_STATUSES.has(st)) {
      const owner = raw.assignee || "unassigned";
      activeWipByAssignee.set(owner, (activeWipByAssignee.get(owner) || 0) + 1);
      if (st === "in_review" || st === "review") {
        const hrs = Number(raw.hoursInCurrentState) || 24;
        reviewHours.push(hrs);
      }
    }
  }

  leadHours.sort((a, b) => a - b);
  cycleHours.sort((a, b) => a - b);

  const avgQueue = mean(queueHours);
  const avgCoding = mean(codingHours);
  const avgReview = mean(reviewHours);
  const totalStageMean = avgQueue + avgCoding + avgReview;
  const flowEfficiencyPct = totalStageMean > 0 ? round2((avgCoding / totalStageMean) * 100) : 0;

  const stages = [
    { stage: "backlog_queue_wait", avgHours: avgQueue, sharePct: totalStageMean > 0 ? round2((avgQueue / totalStageMean) * 100) : 0 },
    { stage: "active_coding", avgHours: avgCoding, sharePct: totalStageMean > 0 ? round2((avgCoding / totalStageMean) * 100) : 0 },
    { stage: "code_review_qa_wait", avgHours: avgReview, sharePct: totalStageMean > 0 ? round2((avgReview / totalStageMean) * 100) : 0 },
  ];
  const bottleneck = [...stages].sort((a, b) => b.avgHours - a.avgHours)[0];

  const wipAudit = [];
  for (const [assignee, count] of activeWipByAssignee.entries()) {
    wipAudit.push({
      assignee,
      activeWip: count,
      wipLimit,
      overLimit: assignee !== "unassigned" && count > wipLimit,
      excessItems: assignee !== "unassigned" ? Math.max(0, count - wipLimit) : 0,
    });
  }
  wipAudit.sort((a, b) => b.activeWip - a.activeWip);

  const p50Cycle = percentile(cycleHours, 0.5);
  const p90Cycle = percentile(cycleHours, 0.9);
  const doraBand = p50Cycle <= 24 ? "ELITE" : p50Cycle <= 72 ? "HIGH" : p50Cycle <= 168 ? "MEDIUM" : "LOW";

  const recommendations = [];
  if (bottleneck.stage === "code_review_qa_wait") {
    recommendations.push("Code review queue dominates elapsed time — enforce <4h PR first-response SLA or auto-split PRs >300 LOC.");
  } else if (bottleneck.stage === "backlog_queue_wait") {
    recommendations.push("Triage queue wait is the primary drag — batch daily 15-min grooming on P0/P1 arrivals.");
  }
  for (const w of wipAudit.filter((x) => x.overLimit)) {
    recommendations.push(`Engineer '${w.assignee}' holds ${w.activeWip} active WIP (limit ${wipLimit}); pause new pulls until 1 item ships.`);
  }
  if (!recommendations.length) {
    recommendations.push("Flow stages and engineer WIP limits are balanced within target thresholds.");
  }

  const result = {
    ok: true,
    service: "sprintpulse-x402",
    metric: "dora-cycle-time",
    source: useSample ? "calibrated-sample" : "custom-issues",
    completedSampleSize: cycleHours.length,
    leadTimeHours: {
      mean: mean(leadHours),
      p50: percentile(leadHours, 0.5),
      p75: percentile(leadHours, 0.75),
      p90: percentile(leadHours, 0.9),
    },
    cycleTimeHours: {
      mean: mean(cycleHours),
      p50: p50Cycle,
      p75: percentile(cycleHours, 0.75),
      p90: p90Cycle,
    },
    doraPerformanceBand: doraBand,
    flowEfficiencyPct,
    stageBreakdown: stages,
    primaryBottleneck: bottleneck,
    wipLimitPerEngineer: wipLimit,
    wipAudit,
    recommendations,
  };
  result.auditReceipt = sha256Receipt({
    metric: result.metric,
    cycleTimeHours: result.cycleTimeHours,
    flowEfficiencyPct: result.flowEfficiencyPct,
    wipAudit: result.wipAudit,
  });
  return result;
}

export function analyzeBlockersAndAssign(input = {}) {
  const useSample = input.sample === true || (!Array.isArray(input.issues) && !input.strict);
  const issues = useSample ? getCalibratedSampleIssues() : input.issues;
  const engineersInput = Array.isArray(input.engineers) && input.engineers.length ? input.engineers : getCalibratedEngineers();

  const byId = new Map();
  const dependents = new Map();
  for (const raw of issues) {
    const id = String(raw.id || "").trim();
    if (!id) continue;
    byId.set(id, {
      id,
      title: String(raw.title || id),
      status: normStatus(raw.status),
      priority: normPriority(raw.priority),
      points: Math.max(0, Number(raw.points ?? raw.estimate ?? 1) || 0),
      assignee: raw.assignee ? String(raw.assignee) : null,
      blockedBy: Array.isArray(raw.blockedBy) ? raw.blockedBy.map((x) => String(x)) : [],
      hoursInCurrentState: Math.max(0, Number(raw.hoursInCurrentState) || 0),
    });
    dependents.set(id, []);
  }

  for (const issue of byId.values()) {
    for (const dep of issue.blockedBy) {
      if (dependents.has(dep)) dependents.get(dep).push(issue.id);
    }
  }

  // Cycle detection via 3-color DFS
  const color = new Map(); // 0=unvisited, 1=visiting, 2=done
  const cycles = [];
  function dfsCycle(id, stack) {
    color.set(id, 1);
    const node = byId.get(id);
    for (const dep of node?.blockedBy || []) {
      if (!byId.has(dep)) continue;
      if (color.get(dep) === 1) {
        const idx = stack.indexOf(dep);
        if (idx !== -1) cycles.push([...stack.slice(idx), dep]);
      } else if (!color.get(dep)) {
        dfsCycle(dep, [...stack, dep]);
      }
    }
    color.set(id, 2);
  }
  for (const id of byId.keys()) {
    if (!color.get(id)) dfsCycle(id, [id]);
  }

  // Transitive downstream blast radius for non-done issues
  function getDownstream(startId) {
    const visited = new Set();
    const queue = [...(dependents.get(startId) || [])];
    while (queue.length) {
      const curr = queue.shift();
      if (visited.has(curr)) continue;
      const node = byId.get(curr);
      if (node && !DONE_STATUSES.has(node.status)) {
        visited.add(curr);
        for (const nxt of dependents.get(curr) || []) queue.push(nxt);
      }
    }
    return [...visited];
  }

  // Longest chain (critical path) among non-done nodes
  const memoPath = new Map();
  function longestChain(id, guard = new Set()) {
    if (memoPath.has(id)) return memoPath.get(id);
    const node = byId.get(id);
    if (!node || DONE_STATUSES.has(node.status) || guard.has(id)) return [];
    guard.add(id);
    let bestTail = [];
    for (const dep of node.blockedBy) {
      const cand = longestChain(dep, new Set(guard));
      if (cand.length > bestTail.length) bestTail = cand;
    }
    const chain = [...bestTail, id];
    memoPath.set(id, chain);
    return chain;
  }

  let criticalPathIds = [];
  for (const issue of byId.values()) {
    if (!DONE_STATUSES.has(issue.status)) {
      const c = longestChain(issue.id);
      if (c.length > criticalPathIds.length) criticalPathIds = c;
    }
  }
  const criticalSet = new Set(criticalPathIds);

  const prioritizedUnblockers = [];
  const staleWipAlerts = [];
  for (const issue of byId.values()) {
    if (DONE_STATUSES.has(issue.status)) continue;
    const downstreamIds = getDownstream(issue.id);
    const blockedPoints = downstreamIds.reduce((s, dId) => s + (byId.get(dId)?.points || 0), 0);
    const prioScore = PRIORITY_WEIGHT[issue.priority] || 10;
    const isBlocker = downstreamIds.length > 0 || BLOCKED_STATUSES.has(issue.status);
    if (isBlocker) {
      const impactScore =
        downstreamIds.length * 25 +
        blockedPoints * 3 +
        prioScore +
        (criticalSet.has(issue.id) ? 20 : 0) +
        Math.min(20, Math.round(issue.hoursInCurrentState / 6));
      prioritizedUnblockers.push({
        id: issue.id,
        title: issue.title,
        status: issue.status,
        priority: issue.priority.toUpperCase(),
        assignee: issue.assignee,
        onCriticalPath: criticalSet.has(issue.id),
        unblocksCount: downstreamIds.length,
        unblocksIds: downstreamIds,
        downstreamPointsUnlocked: blockedPoints,
        hoursInCurrentState: issue.hoursInCurrentState,
        impactScore,
      });
    }
    if (issue.hoursInCurrentState >= 36 || (!issue.assignee && (issue.priority === "p0" || issue.priority === "p1"))) {
      staleWipAlerts.push({
        id: issue.id,
        title: issue.title,
        priority: issue.priority.toUpperCase(),
        assignee: issue.assignee || "UNASSIGNED",
        hoursInCurrentState: issue.hoursInCurrentState,
        reason: !issue.assignee ? "UNASSIGNED_HIGH_PRIORITY" : "STALE_WIP_OVER_36H",
      });
    }
  }
  prioritizedUnblockers.sort((a, b) => b.impactScore - a.impactScore);

  // Roster workload & deterministic assignment recommendations
  const roster = engineersInput.map((e) => {
    const id = typeof e === "string" ? e : String(e.id || e.name);
    const wipLimit = typeof e === "object" && Number(e.wipLimit) > 0 ? Number(e.wipLimit) : 2;
    const activeItems = [...byId.values()].filter((it) => !DONE_STATUSES.has(it.status) && it.assignee === id);
    return {
      id,
      wipLimit,
      activeCount: activeItems.length,
      activePoints: activeItems.reduce((s, it) => s + it.points, 0),
    };
  });

  const beforeLoads = roster.map((r) => r.activeCount);
  const workloadGiniBefore = computeGini(beforeLoads);

  const assignmentRecommendations = [];
  const unassigned = [...byId.values()]
    .filter((it) => !DONE_STATUSES.has(it.status) && !it.assignee)
    .sort((a, b) => (PRIORITY_WEIGHT[b.priority] || 10) - (PRIORITY_WEIGHT[a.priority] || 10));

  for (const task of unassigned) {
    const unresolvedBlockers = task.blockedBy.filter((dep) => {
      const d = byId.get(dep);
      return d && !DONE_STATUSES.has(d.status);
    });
    const sortedRoster = [...roster].sort((a, b) => a.activeCount - b.activeCount || a.activePoints - b.activePoints);
    const best = sortedRoster.find((r) => r.activeCount < r.wipLimit) || sortedRoster[0];
    if (best) {
      assignmentRecommendations.push({
        issueId: task.id,
        title: task.title,
        priority: task.priority.toUpperCase(),
        recommendedAssignee: best.id,
        assigneeCurrentWip: best.activeCount,
        assigneeWipLimit: best.wipLimit,
        readyToStartNow: unresolvedBlockers.length === 0,
        waitingOn: unresolvedBlockers,
      });
      best.activeCount += 1;
      best.activePoints += task.points;
    }
  }

  const workloadGiniAfter = computeGini(roster.map((r) => r.activeCount));
  const riskScore = Math.min(
    100,
    cycles.length * 30 +
      staleWipAlerts.length * 14 +
      prioritizedUnblockers.filter((u) => u.onCriticalPath).length * 10 +
      Math.round(workloadGiniBefore * 25)
  );

  const result = {
    ok: true,
    service: "sprintpulse-x402",
    metric: "blocker-graph-and-assignment",
    source: useSample ? "calibrated-sample" : "custom-issues",
    summary: {
      totalIssues: byId.size,
      cycleCount: cycles.length,
      criticalPathLength: criticalPathIds.length,
      staleOrUnassignedAlerts: staleWipAlerts.length,
      sprintRiskScore: riskScore,
      workloadGiniBefore,
      workloadGiniAfter,
    },
    dependencyCycles: cycles,
    criticalPath: criticalPathIds.map((id) => ({
      id,
      title: byId.get(id)?.title,
      status: byId.get(id)?.status,
      points: byId.get(id)?.points,
      assignee: byId.get(id)?.assignee,
    })),
    prioritizedUnblockers,
    staleWipAlerts,
    assignmentRecommendations,
  };
  result.auditReceipt = sha256Receipt({
    metric: result.metric,
    summary: result.summary,
    criticalPathIds,
    assignmentRecommendations,
  });
  return result;
}

export function getSampleVelocity() {
  return analyzeSprintVelocity({ sample: true });
}

export function getSampleCycleTime() {
  return analyzeCycleTime({ sample: true });
}

export function getSampleBlockers() {
  return analyzeBlockersAndAssign({ sample: true });
}
