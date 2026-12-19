import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import http from "node:http";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { EVM_PAYMENT_CHAINS, PAY_TO_ADDRESS } from "../src/config.js";
import {
  analyzeBlockersAndAssign,
  analyzeCycleTime,
  analyzeSprintVelocity,
  validateSprintInput,
} from "../src/sprintEngine.js";
import { routeRequest } from "../src/router.js";
import {
  buildSampleZipBuffer,
  buildZipBuffer,
  evaluateTransferReceipt,
  signKitToken,
  verifyKitToken,
} from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

test("Sprint velocity, DORA cycle-time & dependency blocker graph engines work deterministically", () => {
  const vel = analyzeSprintVelocity({ sample: true });
  assert.equal(vel.ok, true);
  assert.equal(vel.metric, "sprint-velocity");
  assert.equal(vel.counts.done, 4);
  assert.equal(vel.points.completed, 16);
  assert.ok(vel.nextSprintForecast.targetP50Points > 0);
  assert.match(vel.auditReceipt, /^[a-f0-9]{64}$/);

  const cyc = analyzeCycleTime({ sample: true });
  assert.equal(cyc.ok, true);
  assert.equal(cyc.metric, "dora-cycle-time");
  assert.ok(cyc.cycleTimeHours.p50 > 0);
  assert.ok(cyc.wipAudit.some((w) => w.assignee === "bob" && w.overLimit === true));
  assert.match(cyc.auditReceipt, /^[a-f0-9]{64}$/);

  const blk = analyzeBlockersAndAssign({ sample: true });
  assert.equal(blk.ok, true);
  assert.equal(blk.summary.cycleCount, 0);
  assert.ok(blk.criticalPath.length >= 3);
  assert.equal(blk.prioritizedUnblockers[0].id, "ENG-104");
  assert.equal(blk.assignmentRecommendations.length, 2);
  assert.ok(blk.summary.workloadGiniAfter <= blk.summary.workloadGiniBefore);

  // Cycle detection test on custom cyclic issues
  const cycGraph = analyzeBlockersAndAssign({
    issues: [
      { id: "A", title: "Task A", status: "blocked", priority: "P0", points: 3, blockedBy: ["B"] },
      { id: "B", title: "Task B", status: "blocked", priority: "P0", points: 5, blockedBy: ["A"] },
    ],
  });
  assert.ok(cycGraph.dependencyCycles.length >= 1);

  assert.equal(validateSprintInput(null).ok, false);
  assert.equal(validateSprintInput({ issues: [] }).ok, false);
  assert.equal(validateSprintInput({ sample: true }).ok, true);
});

test("txVerifier ZIP integrity, HMAC tokens, and Arbitrum USDT receipt evaluation work", () => {
  const zip = buildZipBuffer();
  const sampleZip = buildSampleZipBuffer();
  assert.ok(zip.length > 2000);
  assert.ok(sampleZip.length > 300);

  const testRes = execFileSync(
    "python3",
    [
      "-c",
      "import io, sys, zipfile; z = zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())); assert z.testzip() is None; print(len(z.namelist()))",
    ],
    { input: zip }
  )
    .toString()
    .trim();
  assert.equal(Number(testRes), 8);

  const tok = signKitToken({ txHash: "0x" + "b".repeat(64), chain: "arbitrum", symbol: "USDT", amountUsd: 19 });
  assert.equal(verifyKitToken(tok).valid, true);
  assert.equal(verifyKitToken(tok + "bad").valid, false);

  const arbUsdt = EVM_PAYMENT_CHAINS.arbitrum.tokens.USDT.address;
  const paddedPayTo = "0x000000000000000000000000" + PAY_TO_ADDRESS.slice(2).toLowerCase();
  const receipt = {
    status: "0x1",
    logs: [
      {
        address: arbUsdt,
        topics: [
          "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
          "0x0000000000000000000000001111111111111111111111111111111111111111",
          paddedPayTo,
        ],
        data: "0x000000000000000000000000000000000000000000000000000000000121eac0", // 19,000,000
      },
    ],
  };
  const verdict = evaluateTransferReceipt({ receipt, chainKey: "arbitrum", minUsd: 19 });
  assert.equal(verdict.ok, true);
  assert.equal(verdict.symbol, "USDT");
  assert.equal(verdict.amountUsd, 19);
});

test("HTTP server routes return 200/402, discovery metadata, and MCP tools cleanly", async () => {
  const srv = http.createServer((req, res) => routeRequest(req, res));
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const { port } = srv.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    for (const p of [
      "/",
      "/api/health",
      "/api/sample/velocity",
      "/api/sample/cycle-time",
      "/api/sample/blockers",
      "/api/kit-manifest",
      "/api/sample-kit",
      "/.well-known/x402.json",
      "/.well-known/mcp.json",
      "/openapi.json",
      "/llms.txt",
      "/sitemap.xml",
      "/robots.txt",
      "/icon.svg",
      "/badge.svg?mode=velocity",
      "/report?mode=blockers",
      "/guides/sprint-velocity-scope-creep-forecasting-api",
    ]) {
      const res = await fetch(`${base}${p}`);
      assert.equal(res.status, 200, `Expected 200 on ${p}, got ${res.status}`);
    }

    const headHome = await fetch(`${base}/`, { method: "HEAD" });
    assert.equal(headHome.status, 200);

    for (const paid of ["/api/sprint/velocity", "/api/sprint/cycle-time", "/api/sprint/blockers"]) {
      const res = await fetch(`${base}${paid}`, { method: "POST", body: "{}" });
      assert.equal(res.status, 402, `Expected 402 on ${paid}`);
      assert.ok(res.headers.get("payment-required"), `Missing PAYMENT-REQUIRED on ${paid}`);
      assert.ok(res.headers.get("access-control-expose-headers")?.includes("PAYMENT-REQUIRED"));
    }

    const prevRes = await fetch(`${base}/api/preview`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "blockers" }),
    });
    assert.equal(prevRes.status, 200);
    const prevJson = await prevRes.json();
    assert.equal(prevJson.metric, "blocker-graph-and-assignment");

    const mcpRes = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    assert.equal(mcpRes.status, 200);
    const mcpJson = await mcpRes.json();
    assert.equal(mcpJson.result.tools.length, 6);
    assert.ok(mcpJson.result.tools.every((t) => t.annotations?.readOnlyHint === true));
  } finally {
    srv.close();
  }
});

test("stdio MCP CLI responds to initialize and tools/list", async () => {
  const child = spawn("node", [path.join(PROJECT_ROOT, "bin/cli.mjs"), "--stdio"], {
    stdio: ["pipe", "pipe", "pipe"],
  });
  let out = "";
  child.stdout.on("data", (d) => {
    out += d.toString("utf8");
  });
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize" }) + "\n");
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }) + "\n");
  child.stdin.end();
  await new Promise((resolve) => child.on("close", resolve));
  const lines = out.trim().split("\n").map((l) => JSON.parse(l));
  assert.equal(lines.length, 2);
  assert.equal(lines[0].result.serverInfo.name, "sprintpulse-x402");
  assert.equal(lines[1].result.tools.length, 6);
});
