# SprintPulse x402

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-sprintpulse-x402-50cb6b81/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-sprintpulse-x402-50cb6b81)

Zero-dependency pure-Node **Sprint Velocity Forecasting**, **DORA Cycle-Time Bottleneck Audit**, and **Dependency Blocker Graph & Load-Balanced Assignment** API + Streamable HTTP / `stdio` MCP Server.

## Links

- **Live:** [sprint.psyverse.fun](https://sprint.psyverse.fun)
- **GitHub:** [github.com/gewenbo01-debug/sprintpulse-x402](https://github.com/gewenbo01-debug/sprintpulse-x402)
- **Bundle Hub:** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)

## Paid x402 Endpoints (Base USDC `eip155:8453`)

- `POST /api/sprint/velocity` (`$0.002`) — Commitment reliability, scope creep %, carryover drag, and p20/p50/p80 next-sprint capacity forecast.
- `POST /api/sprint/cycle-time` (`$0.002`) — DORA lead & cycle-time `p50`/`p75`/`p90` percentiles, stage bottlenecks, Flow Efficiency, and engineer WIP limit audit.
- `POST /api/sprint/blockers` (`$0.003`) — 3-color DFS dependency cycle detector, critical path, blast-radius ranking, stale-WIP SLAs, and load-balanced assignment.

## Quick Local CLI & MCP

```bash
npx -y github:gewenbo01-debug/sprintpulse-x402 --velocity --sample
npx -y github:gewenbo01-debug/sprintpulse-x402 --cycle --sample
npx -y github:gewenbo01-debug/sprintpulse-x402 --blockers --sample
npx -y github:gewenbo01-debug/sprintpulse-x402 --stdio
```

## Self-Hosted Sprint Ops & DORA Kit ($19)

Unlock all 8 zero-dependency Node modules (`velocity-forecaster.mjs`, `dora-cycle-time.mjs`, `blocker-dag-solver.mjs`, `wip-load-balancer.mjs`, `linear-github-adapter.mjs`, `standup-digest-cli.mjs`, `mcp-sprint-tools.mjs`) on 5 EVM chains (`USDC`/`USDT`) or via [PayPal ($19)](https://paypal.me/gewenbo888/19) / [psyverse.fun/payment](https://psyverse.fun/payment).

Part of the [Psyverse](https://psyverse.fun) portfolio by [Gewenbo](https://psyverse.fun).
