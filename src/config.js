/**
 * Core configuration for SprintPulse x402
 * (Deterministic Sprint Velocity, DORA Cycle-Time & Dependency Blocker Audit Engine).
 */

export const SERVICE_ID = "sprintpulse-x402";
export const SERVICE_NAME = "SprintPulse x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://sprint.psyverse.fun";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/sprintpulse-x402";
export const GLAMA_CONNECTOR_URL =
  "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/sprintpulse-x402";
export const GLAMA_BADGE_URL =
  "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/sprintpulse-x402/badges/score.svg";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";

export const LICENSE_SIGNING_SECRET =
  process.env.SPRINTPULSE_LICENSE_SECRET || "sprintpulse-x402-ops-secret-2026";

export const PRICING = {
  velocityAtomic: "2000", // $0.002 USDC on Base
  cycleAtomic: "2000", // $0.002 USDC on Base
  blockersAtomic: "3000", // $0.003 USDC on Base
  kitUsd: 19,
  kitAtomic: 19_000_000,
};

export const SAMPLE_SCENARIOS = [
  { mode: "velocity", label: "Sprint Velocity · Scope Creep & Monte-Carlo Forecast" },
  { mode: "cycle-time", label: "DORA Cycle Time · Review Bottleneck & WIP Audit" },
  { mode: "blockers", label: "Dependency Graph · Critical Path & Load Balance" },
];

export const EVM_PAYMENT_CHAINS = {
  base: {
    name: "Base Mainnet",
    chainId: 8453,
    rpcUrl: "https://mainnet.base.org",
    rpcUrls: ["https://mainnet.base.org", "https://base-rpc.publicnode.com", "https://1rpc.io/base"],
    tokens: { USDC: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 } },
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    name: "Arbitrum One",
    chainId: 42161,
    rpcUrl: "https://arb1.arbitrum.io/rpc",
    rpcUrls: ["https://arb1.arbitrum.io/rpc", "https://arbitrum-one-rpc.publicnode.com", "https://1rpc.io/arb"],
    tokens: {
      USDC: { address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6 },
      USDT: { address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", decimals: 6 },
    },
    explorer: "https://arbiscan.io/tx/",
  },
  optimism: {
    name: "Optimism",
    chainId: 10,
    rpcUrl: "https://mainnet.optimism.io",
    rpcUrls: ["https://mainnet.optimism.io", "https://optimism-rpc.publicnode.com", "https://1rpc.io/op"],
    tokens: {
      USDC: { address: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", decimals: 6 },
      USDT: { address: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58", decimals: 6 },
    },
    explorer: "https://optimistic.etherscan.io/tx/",
  },
  polygon: {
    name: "Polygon PoS",
    chainId: 137,
    rpcUrl: "https://polygon-bor-rpc.publicnode.com",
    rpcUrls: ["https://polygon-bor-rpc.publicnode.com", "https://1rpc.io/matic", "https://polygon-rpc.com"],
    tokens: {
      USDC: { address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6 },
      USDT: { address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", decimals: 6 },
    },
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    name: "Ethereum Mainnet",
    chainId: 1,
    rpcUrl: "https://ethereum-rpc.publicnode.com",
    rpcUrls: ["https://ethereum-rpc.publicnode.com", "https://1rpc.io/eth", "https://cloudflare-eth.com"],
    tokens: {
      USDC: { address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 },
      USDT: { address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6 },
    },
    explorer: "https://etherscan.io/tx/",
  },
};

export const SPRINT_GUIDES = [
  {
    slug: "sprint-velocity-scope-creep-forecasting-api",
    title: "Measure True Sprint Velocity, Scope Creep & Next-Sprint Capacity ($0.002)",
    description:
      "Calculate commitment reliability, mid-sprint scope creep, carryover drag, and p20/p50/p80 capacity forecasts in deterministic JSON via x402 & MCP.",
    summary:
      "Average-only velocity calculators hide 30% mid-sprint scope creep and last-day ticket dumps. SprintPulse audits commitment vs completion, quantifies carryover drag, and computes conservative p20/p50/p80 sprint capacity bands from $0.002 Base USDC.",
    faqs: [
      {
        q: "How does SprintPulse calculate next-sprint commitment capacity?",
        a: "SprintPulse combines recent sprint completion points with current carryover load and scope-creep variance to output p20 conservative, p50 target, and p80 stretch capacity bands.",
      },
      {
        q: "Why track scope creep separately from carryover?",
        a: "Carryover indicates estimation or blocker drag on planned work, whereas mid-sprint additions show interrupt-driven planning failure that destroys focus.",
      },
    ],
  },
  {
    slug: "dora-cycle-time-code-review-bottleneck-audit",
    title: "Pinpoint Code Review Bottlenecks with DORA Cycle Time & WIP Limits ($0.002)",
    description:
      "Break engineering lead time into backlog wait, coding time, and PR review delay with p50/p75/p90 percentiles and Little's Law WIP alerts.",
    summary:
      "When cycle time spikes from 18 hours to 96 hours, teams blame coding speed when 65% of delay sits in unreviewed PR queues. SprintPulse breaks stage timestamps into p50/p75/p90 percentiles and flags overloaded WIP engineers.",
    faqs: [
      {
        q: "What is the difference between Lead Time and Cycle Time in SprintPulse?",
        a: "Lead Time measures from ticket creation (createdAt) to completion (completedAt). Cycle Time measures from active work start (startedAt) to completion, isolating execution flow from backlog wait.",
      },
      {
        q: "How does Flow Efficiency work?",
        a: "Flow Efficiency divides active coding hours by total elapsed lead-time hours, revealing how much time tickets actually move versus waiting in review or triage.",
      },
    ],
  },
  {
    slug: "critical-path-dependency-blocker-graph-ai-agents",
    title: "Detect Dependency Cycles, Critical Paths & Optimal Ticket Assignment ($0.003)",
    description:
      "Run topological cycle detection, blast-radius ranking, stale-WIP SLA alerts, and capacity-aware ticket assignment across GitHub, Linear, or Jira JSON.",
    summary:
      "Autonomous engineering PM agents frequently assign blocked P0 tasks or miss circular dependencies across sprint boards. SprintPulse builds the full DAG, catches cycles, ranks unblockers by downstream points, and balances team WIP.",
    faqs: [
      {
        q: "How does SprintPulse rank which blocker to resolve first?",
        a: "Each blocker is scored by transitive downstream unblocked count, total blocked story points, critical-path membership, P0/P1 severity, and staleness hours.",
      },
      {
        q: "How does load-balanced assignment avoid overloading top engineers?",
        a: "SprintPulse computes current active WIP per roster member, rejects candidates at or above WIP capacity, and assigns unassigned unblocked tickets to the lowest-load available owner.",
      },
    ],
  },
  {
    slug: "deterministic-sprint-ops-without-llm-hallucination",
    title: "Why Engineering Sprint Math Must Be Deterministic—Not LLM Guessing",
    description:
      "Replace flaky LLM spreadsheet math with zero-dependency deterministic percentiles, Gini workload fairness, and SHA-256 audit receipts.",
    summary:
      "Asking an LLM to sum story points, compute p90 cycle time, or find DAG cycles across 100 Jira/Linear issues causes silent arithmetic drift. SprintPulse executes pure-Node math with SHA-256 audit receipts for reproducible CI/standup gates.",
    faqs: [
      {
        q: "What is included in the auditReceipt field?",
        a: "Every SprintPulse response emits a deterministic SHA-256 digest over the normalized input metrics and computed verdict so standup bots and compliance logs can verify unchanged calculations.",
      },
    ],
  },
  {
    slug: "self-host-sprint-ops-dora-kit-nodejs",
    title: "Self-Host Pure-Node Sprint Velocity, DORA & Blocker Kit in CI or MCP",
    description:
      "Embed deterministic velocity forecasting, DORA stage percentiles, DAG blocker detection, and GitHub/Linear adapters with zero npm dependencies.",
    summary:
      "SaaS engineering analytics suites charge $39-$99 per seat per month for basic cycle-time charts. The $19 SprintPulse Ops Kit gives you 8 pure-Node ES modules you can embed directly into GitHub Actions, Linear webhooks, or local MCP servers.",
    faqs: [
      {
        q: "What is inside the $19 SprintPulse Ops & DORA Kit ZIP?",
        a: "The $19 kit includes 8 zero-dependency Node 18+ modules: velocity forecaster, DORA cycle-time analyzer, DAG blocker & critical-path solver, WIP load balancer, Linear/GitHub normalizer, CLI runner, and MCP tool handlers.",
      },
    ],
  },
];
