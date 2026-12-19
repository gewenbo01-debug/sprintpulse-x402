/**
 * Streamable HTTP & stdio MCP Server for SprintPulse x402.
 */

import {
  CANONICAL_URL,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import {
  analyzeBlockersAndAssign,
  analyzeCycleTime,
  analyzeSprintVelocity,
  getSampleBlockers,
  getSampleCycleTime,
  getSampleVelocity,
  validateSprintInput,
} from "./sprintEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "analyze_sprint_velocity",
    description:
      "Compute sprint velocity, commitment reliability, mid-sprint scope creep %, carryover drag, and p20/p50/p80 capacity forecast from an issue list or calibrated sample.",
    annotations: {
      title: "Sprint Velocity & Scope Creep Auditor",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        sprintDays: { type: "number", minimum: 1, maximum: 60, description: "Sprint length in days (default 14)" },
        plannedPoints: { type: "number", minimum: 0, description: "Optional explicit planned story points" },
        historyVelocities: { type: "array", items: { type: "number" }, description: "Previous sprint completed point totals" },
        issues: { type: "array", items: { type: "object" }, description: "Sprint issues array (id, title, points, status, addedMidSprint, completedAt)" },
        sample: { type: "boolean", description: "Use calibrated sample sprint dataset" },
      },
    },
  },
  {
    name: "analyze_dora_cycle_time",
    description:
      "Compute DORA lead & cycle-time percentiles (p50/p75/p90), backlog/coding/review stage breakdown, Flow Efficiency, and engineer WIP limit alerts.",
    annotations: {
      title: "DORA Cycle Time & Bottleneck Analyzer",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        wipLimitPerEngineer: { type: "number", minimum: 1, maximum: 20, description: "Max active WIP per engineer (default 2)" },
        issues: { type: "array", items: { type: "object" }, description: "Issues with createdAt, startedAt, reviewAt, completedAt, status, assignee" },
        sample: { type: "boolean", description: "Use calibrated sample sprint dataset" },
      },
    },
  },
  {
    name: "analyze_sprint_blockers",
    description:
      "Run dependency DAG cycle detection, critical path tracing, transitive blast-radius unblocker ranking, stale-WIP alerts, and load-balanced engineer assignment.",
    annotations: {
      title: "Dependency Blocker Graph & Load Balancer",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        issues: { type: "array", items: { type: "object" }, description: "Issues with id, title, status, priority, points, assignee, blockedBy, hoursInCurrentState" },
        engineers: { type: "array", items: { type: "object" }, description: "Optional engineer roster [{ id, wipLimit }]" },
        sample: { type: "boolean", description: "Use calibrated sample sprint dataset" },
      },
    },
  },
  {
    name: "get_sprintpulse_health",
    description: "Check SprintPulse x402 deterministic sprint engine status and endpoint pricing.",
    annotations: {
      title: "SprintPulse Service Health",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
  {
    name: "preview_sprintpulse_sample",
    description: "Return calibrated offline sprint sample reports for velocity, DORA cycle-time, or dependency blocker graph.",
    annotations: {
      title: "SprintPulse Sample Preview",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        mode: { type: "string", enum: ["velocity", "cycle-time", "blockers"], description: "Sample scenario to return" },
      },
    },
  },
  {
    name: "get_sprintpulse_pricing",
    description: "Return Base USDC x402 per-call pricing ($0.002-$0.003) and $19 5-chain self-hosted SprintPulse Ops & DORA Kit details.",
    annotations: {
      title: "SprintPulse Pricing & Kit Info",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonContent(obj) {
  return { content: [{ type: "text", text: JSON.stringify(obj, null, 2) }] };
}

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  if (!rpc || typeof rpc !== "object") {
    return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid JSON-RPC request" } };
  }
  const { id, method, params } = rpc;
  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }
  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-03-26",
        capabilities: { tools: {} },
        serverInfo: { name: SERVICE_ID, version: SERVICE_VERSION },
      },
    };
  }
  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: TOOL_LIST } };
  }
  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};
    try {
      if (toolName === "get_sprintpulse_health") {
        return {
          jsonrpc: "2.0",
          id,
          result: jsonContent({
            ok: true,
            service: SERVICE_ID,
            name: SERVICE_NAME,
            version: SERVICE_VERSION,
            canonicalUrl: CANONICAL_URL,
            runtime: "pure-node-zero-dep",
            maxIssuesPerCall: 500,
          }),
        };
      }
      if (toolName === "preview_sprintpulse_sample") {
        const mode = String(args.mode || "velocity");
        const data = mode === "cycle-time" ? getSampleCycleTime() : mode === "blockers" ? getSampleBlockers() : getSampleVelocity();
        return { jsonrpc: "2.0", id, result: jsonContent(data) };
      }
      if (toolName === "get_sprintpulse_pricing") {
        return {
          jsonrpc: "2.0",
          id,
          result: jsonContent({
            service: SERVICE_NAME,
            network: "eip155:8453",
            endpoints: [
              { path: "/api/sprint/velocity", usd: 0.002 },
              { path: "/api/sprint/cycle-time", usd: 0.002 },
              { path: "/api/sprint/blockers", usd: 0.003 },
            ],
            selfHostedKitUsd: PRICING.kitUsd,
            url: `${baseUrl}/#kit`,
          }),
        };
      }

      const paymentPayload = extractPaymentHeader(headers);

      if (toolName === "analyze_sprint_velocity") {
        if (args.sample === true || !Array.isArray(args.issues)) {
          return { jsonrpc: "2.0", id, result: jsonContent(analyzeSprintVelocity({ ...args, sample: true })) };
        }
        const chk = validateSprintInput(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: { isError: true, ...jsonContent({ error: chk.error }) } };
        if (paymentPayload) {
          const settled = await verifyAndSettleX402({
            paymentPayload,
            amountAtomic: PRICING.velocityAtomic,
            resourceUrl: `${baseUrl}/api/sprint/velocity`,
            description: "Sprint velocity & scope creep audit ($0.002 Base USDC)",
          });
          if (!settled.ok) {
            return {
              jsonrpc: "2.0",
              id,
              result: {
                isError: true,
                ...jsonContent(
                  buildPaymentRequiredBody({
                    amountAtomic: PRICING.velocityAtomic,
                    resourceUrl: `${baseUrl}/api/sprint/velocity`,
                    description: "Sprint velocity & scope creep audit ($0.002 Base USDC)",
                  })
                ),
              },
            };
          }
        }
        return { jsonrpc: "2.0", id, result: jsonContent(analyzeSprintVelocity(args)) };
      }

      if (toolName === "analyze_dora_cycle_time") {
        if (args.sample === true || !Array.isArray(args.issues)) {
          return { jsonrpc: "2.0", id, result: jsonContent(analyzeCycleTime({ ...args, sample: true })) };
        }
        const chk = validateSprintInput(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: { isError: true, ...jsonContent({ error: chk.error }) } };
        if (paymentPayload) {
          const settled = await verifyAndSettleX402({
            paymentPayload,
            amountAtomic: PRICING.cycleAtomic,
            resourceUrl: `${baseUrl}/api/sprint/cycle-time`,
            description: "DORA cycle-time & WIP bottleneck audit ($0.002 Base USDC)",
          });
          if (!settled.ok) {
            return {
              jsonrpc: "2.0",
              id,
              result: {
                isError: true,
                ...jsonContent(
                  buildPaymentRequiredBody({
                    amountAtomic: PRICING.cycleAtomic,
                    resourceUrl: `${baseUrl}/api/sprint/cycle-time`,
                    description: "DORA cycle-time & WIP bottleneck audit ($0.002 Base USDC)",
                  })
                ),
              },
            };
          }
        }
        return { jsonrpc: "2.0", id, result: jsonContent(analyzeCycleTime(args)) };
      }

      if (toolName === "analyze_sprint_blockers") {
        if (args.sample === true || !Array.isArray(args.issues)) {
          return { jsonrpc: "2.0", id, result: jsonContent(analyzeBlockersAndAssign({ ...args, sample: true })) };
        }
        const chk = validateSprintInput(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: { isError: true, ...jsonContent({ error: chk.error }) } };
        if (paymentPayload) {
          const settled = await verifyAndSettleX402({
            paymentPayload,
            amountAtomic: PRICING.blockersAtomic,
            resourceUrl: `${baseUrl}/api/sprint/blockers`,
            description: "Dependency blocker graph & load-balanced assignment ($0.003 Base USDC)",
          });
          if (!settled.ok) {
            return {
              jsonrpc: "2.0",
              id,
              result: {
                isError: true,
                ...jsonContent(
                  buildPaymentRequiredBody({
                    amountAtomic: PRICING.blockersAtomic,
                    resourceUrl: `${baseUrl}/api/sprint/blockers`,
                    description: "Dependency blocker graph & load-balanced assignment ($0.003 Base USDC)",
                  })
                ),
              },
            };
          }
        }
        return { jsonrpc: "2.0", id, result: jsonContent(analyzeBlockersAndAssign(args)) };
      }

      return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${toolName}` } };
    } catch (err) {
      return { jsonrpc: "2.0", id, result: { isError: true, ...jsonContent({ error: err?.message || "Tool execution failed" }) } };
    }
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}
