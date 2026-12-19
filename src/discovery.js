/**
 * Discovery descriptors for SprintPulse x402:
 * /.well-known/x402.json, /.well-known/mcp.json, /openapi.json, /llms.txt
 */

import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SAMPLE_SCENARIOS,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { getSampleBlockers, getSampleCycleTime, getSampleVelocity } from "./sprintEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "POST",
      url: `${baseUrl}/api/sprint/velocity`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Deterministic sprint velocity, commitment reliability, mid-sprint scope creep, carryover drag & p20/p50/p80 capacity forecast ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.velocityAtomic,
        "Sprint velocity, scope creep & p20/p50/p80 capacity forecast ($0.002 Base USDC)",
        `${baseUrl}/api/sprint/velocity`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/sprint/cycle-time`,
      pricing: "$0.002 USDC (Base)",
      description:
        "DORA lead & cycle-time percentiles (p50/p75/p90), stage bottleneck breakdown, Flow Efficiency & WIP limit audit ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.cycleAtomic,
        "DORA cycle time p50/p75/p90 & PR review bottleneck audit ($0.002 Base USDC)",
        `${baseUrl}/api/sprint/cycle-time`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/sprint/blockers`,
      pricing: "$0.003 USDC (Base)",
      description:
        "Dependency graph cycle detection, critical path, blast-radius blocker ranking, stale-WIP alerts & load-balanced assignment ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.blockersAtomic,
        "Dependency graph cycle detection, critical path & ticket assignment ($0.003 Base USDC)",
        `${baseUrl}/api/sprint/blockers`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — Deterministic Sprint Velocity, DORA Cycle-Time & Dependency Blocker Audit Engine`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/velocity`,
    resources: [
      `${baseUrl}/api/sprint/velocity`,
      `${baseUrl}/api/sprint/cycle-time`,
      `${baseUrl}/api/sprint/blockers`,
    ],
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Deterministic sprint velocity forecasting, DORA cycle-time percentiles, and dependency blocker graph & assignment API.",
    url: baseUrl,
    remotes: [{ type: "streamable-http", url: `${baseUrl}/mcp` }],
    x402: {
      network: "eip155:8453",
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      endpoints: [
        { path: "/api/sprint/velocity", method: "POST", priceUsd: "0.002", amountAtomic: PRICING.velocityAtomic },
        { path: "/api/sprint/cycle-time", method: "POST", priceUsd: "0.002", amountAtomic: PRICING.cycleAtomic },
        { path: "/api/sprint/blockers", method: "POST", priceUsd: "0.003", amountAtomic: PRICING.blockersAtomic },
      ],
    },
    repository: GITHUB_REPO_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  const sampleVel = getSampleVelocity();
  const sampleCycle = getSampleCycleTime();
  const sampleBlk = getSampleBlockers();
  return {
    openapi: "3.1.0",
    info: {
      title: SERVICE_NAME,
      version: SERVICE_VERSION,
      description:
        "Zero-dependency deterministic sprint velocity forecasting, DORA cycle-time percentiles, and dependency blocker graph audit.",
      contact: {
        name: "Psyverse",
        url: PAYMENT_PORTAL,
      },
      "x-guidance": `1. Test FREE /api/health, /api/sample/velocity, /api/sample/cycle-time, /api/sample/blockers, or /mcp first. 2. Paid x402 routes require EIP-3009 USDC on Base (eip155:8453) to ${PAY_TO_ADDRESS} via PAYMENT-SIGNATURE ($0.002-$0.003). 3. Unlock the $19 SprintPulse Ops & DORA Kit ZIP via POST /api/verify-tx.`,
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "getHealth",
          summary: "Service health and endpoint pricing",
          security: [],
          responses: { "200": { description: "Healthy service status JSON" } },
        },
      },
      "/api/sample/velocity": {
        get: {
          operationId: "getSampleVelocity",
          summary: "Deterministic offline sprint velocity & scope creep sample",
          security: [],
          responses: { "200": { description: "Sample sprint velocity JSON", content: { "application/json": { example: sampleVel } } } },
        },
      },
      "/api/sample/cycle-time": {
        get: {
          operationId: "getSampleCycleTime",
          summary: "Deterministic offline DORA cycle-time & WIP bottleneck sample",
          security: [],
          responses: { "200": { description: "Sample cycle time JSON", content: { "application/json": { example: sampleCycle } } } },
        },
      },
      "/api/sample/blockers": {
        get: {
          operationId: "getSampleBlockers",
          summary: "Deterministic offline dependency blocker graph & assignment sample",
          security: [],
          responses: { "200": { description: "Sample blocker graph JSON", content: { "application/json": { example: sampleBlk } } } },
        },
      },
      "/api/sprint/velocity": {
        post: {
          operationId: "analyzeSprintVelocity",
          summary: "Analyze sprint velocity, scope creep, carryover & p20/p50/p80 forecast ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    sprintDays: { type: "number", default: 14 },
                    historyVelocities: { type: "array", items: { type: "number" } },
                    issues: { type: "array", items: { type: "object" } },
                    sample: { type: "boolean", default: true },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Sprint velocity forecast JSON", content: { "application/json": { example: sampleVel } } },
            "402": { description: "x402 Payment Required ($0.002 USDC Base)" },
          },
        },
      },
      "/api/sprint/cycle-time": {
        post: {
          operationId: "analyzeCycleTime",
          summary: "Analyze DORA lead/cycle-time percentiles, stage bottlenecks & WIP limits ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    wipLimitPerEngineer: { type: "number", default: 2 },
                    issues: { type: "array", items: { type: "object" } },
                    sample: { type: "boolean", default: true },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "DORA cycle-time breakdown JSON", content: { "application/json": { example: sampleCycle } } },
            "402": { description: "x402 Payment Required ($0.002 USDC Base)" },
          },
        },
      },
      "/api/sprint/blockers": {
        post: {
          operationId: "analyzeBlockersAndAssign",
          summary: "Detect DAG cycles, critical path, stale WIP & load-balanced assignments ($0.003 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.003", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    issues: { type: "array", items: { type: "object" } },
                    engineers: { type: "array", items: { type: "object" } },
                    sample: { type: "boolean", default: true },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Blocker graph & assignment plan JSON", content: { "application/json": { example: sampleBlk } } },
            "402": { description: "x402 Payment Required ($0.003 USDC Base)" },
          },
        },
      },
      "/mcp": {
        post: {
          operationId: "callMcp",
          summary: "Streamable HTTP MCP endpoint",
          security: [],
          responses: { "200": { description: "JSON-RPC 2.0 MCP response" } },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Deterministic Sprint Velocity, DORA Cycle-Time & Dependency Blocker Graph Audit API via Base USDC x402 & MCP.

## Base URL
${baseUrl}

## Free Endpoints
- GET ${baseUrl}/api/health
- GET ${baseUrl}/api/sample/velocity
- GET ${baseUrl}/api/sample/cycle-time
- GET ${baseUrl}/api/sample/blockers
- GET ${baseUrl}/api/sample-kit
- POST ${baseUrl}/mcp (Streamable HTTP MCP, 6 read-only tools)

## Paid x402 Endpoints (Base USDC eip155:8453 -> ${PAY_TO_ADDRESS})
- POST/GET ${baseUrl}/api/sprint/velocity ($0.002 USDC) — Sprint velocity, scope creep & p20/p50/p80 capacity forecast
- POST/GET ${baseUrl}/api/sprint/cycle-time ($0.002 USDC) — DORA lead/cycle percentiles, review bottlenecks & WIP audit
- POST/GET ${baseUrl}/api/sprint/blockers ($0.003 USDC) — Dependency cycle detector, critical path & load-balanced assignment

## Self-Hosted Sprint Ops & DORA Kit ($19 USDC/USDT on Base/Arbitrum/Optimism/Polygon/Ethereum or PayPal)
- POST ${baseUrl}/api/verify-tx {"chain":"base","txHash":"0x..."}
- Bundle Hub ($59): ${HUB_URL}
- Scenarios: ${SAMPLE_SCENARIOS.map((s) => s.mode).join(", ")}
`;
}
