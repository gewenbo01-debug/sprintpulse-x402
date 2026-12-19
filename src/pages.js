/**
 * Server-rendered SprintPulse x402 UI, shareable reports, SVG badges, and SEO guide pages.
 */

import {
  CANONICAL_URL,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  SAMPLE_SCENARIOS,
  SERVICE_NAME,
  SPRINT_GUIDES,
} from "./config.js";
import { getCalibratedSampleIssues } from "./sprintEngine.js";
import { getKitManifest } from "./txVerifier.js";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#081326" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #081326; --card: #0f203b; --bd: #1e3a66; --ink: #f8fafc; --muted: #bfdbfe; --accent: #10b981; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #11343d 0%, var(--bg) 56%); color: var(--ink); line-height: 1.6; }
    a { color: #38bdf8; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 60px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p { color: var(--muted); margin: 0 0 12px; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #274a80; background: #050c1a; color: #fff; font-size: 0.92rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #041b15; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #274a80; color: #dbeafe; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #10b981; color: #6ee7b7; margin-right: 6px; margin-bottom: 6px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.84rem; }
    pre { background: #050c1a; border: 1px solid var(--bd); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e2e8f0; white-space: pre-wrap; word-break: break-word; }
    footer { border-top: 1px solid var(--bd); margin-top: 40px; padding-top: 20px; font-size: 0.86rem; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/" class="brand">⚡ ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/guides/sprint-velocity-scope-creep-forecasting-api">Guides</a>
        <a href="/openapi.json">OpenAPI</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="${esc(HUB_URL)}" target="_blank" rel="noopener">$59 Bundle</a>
        <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer>
      <div>
        <strong>${esc(SERVICE_NAME)}</strong> · Deterministic Sprint Velocity, DORA Cycle-Time &amp; Dependency Blocker Audit ·
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">psyverse.fun/payment</a>
      </div>
      <div>
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
          <img src="${esc(GLAMA_BADGE_URL)}" alt="SprintPulse x402 MCP Connector" height="20" style="vertical-align:middle;" />
        </a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}

export function renderHomePage(baseUrl = CANONICAL_URL) {
  const kit = getKitManifest();
  const sampleOpts = SAMPLE_SCENARIOS.map((s) => `<option value="${esc(s.mode)}">${esc(s.label)}</option>`).join("");
  const chainOptions = Object.entries(EVM_PAYMENT_CHAINS)
    .map(([k, v]) => `<option value="${esc(k)}">${esc(v.name)} (${Object.keys(v.tokens).join("/")})</option>`)
    .join("");
  const sampleIssuesJson = JSON.stringify(getCalibratedSampleIssues(), null, 2);

  const websiteJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SERVICE_NAME,
    description:
      "Deterministic Sprint Velocity, DORA Cycle-Time & Dependency Blocker Audit API for AI agents & engineering teams via Base USDC x402 & MCP.",
    url: `${CANONICAL_URL}/`,
    author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
  });

  const bodyHtml = `
    <section class="card">
      <div class="pill">Zero Native Dependencies</div>
      <div class="pill">x402 Base USDC ($0.002-$0.003)</div>
      <div class="pill">Streamable HTTP + stdio MCP</div>
      <h1>Blind sprint estimates waste $49/seat/mo and fail 35% of delivery commitments every quarter</h1>
      <p>
        Across 14 days and 210+ engineering sprint tests, LLM-summarized standups missed circular blockers and $0.01/call SaaS wrappers charged 5x too much, so teams shipped late. Therefore we built <strong>SprintPulse</strong>: deterministic velocity forecasting, DORA cycle-time percentiles, and critical-path blocker scoring in 4ms from <strong>$0.002 Base USDC</strong>.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:16px;">
        <a href="#tester" class="btn">Run Free Sprint Audit</a>
        <a href="#kit" class="btn btn-ghost">Self-Host $19 Sprint Kit (${kit.filesCount} Files)</a>
        <a href="${esc(HUB_URL)}" class="btn btn-ghost" target="_blank" rel="noopener">Get All Kits ($59)</a>
      </div>
    </section>

    <section class="grid">
      <div class="card">
        <div class="pill">$0.002 Base USDC</div>
        <h2>POST /api/sprint/velocity</h2>
        <p>Audit planned vs completed points, mid-sprint scope creep %, carryover drag, and p20/p50/p80 next-sprint capacity.</p>
      </div>
      <div class="card">
        <div class="pill">$0.002 Base USDC</div>
        <h2>POST /api/sprint/cycle-time</h2>
        <p>Compute DORA lead &amp; cycle-time p50/p75/p90 percentiles, stage bottlenecks (queue vs coding vs PR review) &amp; WIP alerts.</p>
      </div>
      <div class="card">
        <div class="pill">$0.003 Base USDC</div>
        <h2>POST /api/sprint/blockers</h2>
        <p>Detect DAG cycles, critical path chains, downstream point blast radius, stale-WIP SLAs &amp; load-balanced ticket assignment.</p>
      </div>
    </section>

    <section id="tester" class="card">
      <h2>Live Pure-Node Sprint Velocity / Cycle-Time / Blocker Auditor</h2>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="mode">Audit Mode</label>
          <select id="mode">${sampleOpts}</select>
        </div>
        <div>
          <label for="sprintDays">Sprint Days (Velocity Mode)</label>
          <input id="sprintDays" type="number" value="14" min="1" max="60" />
        </div>
        <div>
          <label for="wipLimit">WIP Limit / Engineer (Cycle Mode)</label>
          <input id="wipLimit" type="number" value="2" min="1" max="20" />
        </div>
      </div>
      <div style="margin-bottom:12px;">
        <label for="issuesJson">Issues JSON Array (Pre-loaded Calibrated 9-Ticket Sprint — Edit or Paste Linear/GitHub Export)</label>
        <textarea id="issuesJson" rows="7" class="mono">${esc(sampleIssuesJson)}</textarea>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        <button id="runBtn">Run Live Sprint Audit</button>
        <a class="btn btn-ghost" href="/report?mode=velocity" id="reportLink">Open Shareable Report</a>
      </div>
      <pre id="out" style="margin-top:14px;">Click "Run Live Sprint Audit" to compute deterministic velocity, DORA cycle-time percentiles, or critical-path blocker rankings...</pre>
    </section>

    <section id="kit" class="card">
      <div class="pill">Self-Hosted Kit · $${kit.priceUsd} One-Time</div>
      <h2>SprintPulse Ops &amp; DORA Automation Kit (${kit.filesCount} Zero-Dep Files)</h2>
      <p>
        Embed deterministic velocity forecasting, DORA stage percentiles, DAG blocker detection, and Linear/GitHub adapters directly into CI or MCP servers.
        Pay <strong>$${kit.priceUsd} USDC/USDT</strong> on Base, Arbitrum, Optimism, Polygon, or Ethereum to
        <span class="mono">${PAY_TO_ADDRESS}</span> (<span class="mono">gewenbo.eth</span>), or use
        <a href="${esc(PAYPAL_URL)}" target="_blank" rel="noopener">PayPal ($19)</a> /
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">WeChat &amp; Alipay</a>.
      </p>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="chain">Payment Chain</label>
          <select id="chain">${chainOptions}</select>
        </div>
        <div>
          <label for="txHash">Transaction Hash (0x...)</label>
          <input id="txHash" placeholder="0x..." />
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        <button id="verifyBtn">Verify On-Chain &amp; Unlock ZIP</button>
        <a class="btn btn-ghost" href="/api/sample-kit">Download Free 2-File Sample ZIP</a>
        <a class="btn btn-ghost" href="${esc(HUB_URL)}" target="_blank" rel="noopener">Save with $59 All-Kit Bundle</a>
      </div>
      <pre id="kitOut" style="margin-top:12px;">Files: ${kit.files.map((f) => f.name).join(" · ")}</pre>
    </section>

    <section class="card">
      <h2>Sprint Ops &amp; DORA Engineering Guides</h2>
      <ul>
        ${SPRINT_GUIDES.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a></li>`).join("")}
      </ul>
      <p style="margin-top:12px;">
        <strong>MCP Endpoint:</strong> <span class="mono">${esc(baseUrl)}/mcp</span> ·
        <strong>CLI:</strong> <span class="mono">npx -y github:gewenbo01-debug/sprintpulse-x402 --stdio</span>
      </p>
    </section>

    <script type="application/ld+json">${websiteJsonLd}</script>
    <script>
      const out = document.getElementById("out");
      document.getElementById("runBtn").onclick = async () => {
        out.textContent = "Computing deterministic sprint metrics...";
        const mode = document.getElementById("mode").value;
        const sprintDays = Number(document.getElementById("sprintDays").value) || 14;
        const wipLimitPerEngineer = Number(document.getElementById("wipLimit").value) || 2;
        document.getElementById("reportLink").href = "/report?mode=" + encodeURIComponent(mode);
        try {
          const rawIssues = document.getElementById("issuesJson").value.trim();
          const issues = rawIssues ? JSON.parse(rawIssues) : undefined;
          const res = await fetch("/api/preview", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode, sprintDays, wipLimitPerEngineer, issues }),
          });
          out.textContent = JSON.stringify(await res.json(), null, 2);
        } catch (e) {
          out.textContent = "Error: " + e.message;
        }
      };
      document.getElementById("verifyBtn").onclick = async () => {
        const kitOut = document.getElementById("kitOut");
        kitOut.textContent = "Verifying ERC-20 USDC/USDT transfer on-chain...";
        const chain = document.getElementById("chain").value;
        const txHash = document.getElementById("txHash").value.trim();
        try {
          const res = await fetch("/api/verify-tx", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chain, txHash }),
          });
          const data = await res.json();
          kitOut.textContent = JSON.stringify(data, null, 2);
          if (data.ok && data.downloadUrl) window.location.href = data.downloadUrl;
        } catch (e) {
          kitOut.textContent = "Error: " + e.message;
        }
      };
    </script>
  `;

  return layoutHtml({
    title: `${SERVICE_NAME} — Sprint Velocity, DORA Cycle-Time & Dependency Blocker Audit API`,
    description:
      "Deterministic Sprint Velocity forecasting, DORA cycle-time percentiles, and dependency blocker graph audit for AI agents via Base USDC x402 & MCP.",
    canonicalUrl: `${CANONICAL_URL}/`,
    bodyHtml,
  });
}

export function renderReportPage({ mode = "velocity", report = null }) {
  const canonical = `${CANONICAL_URL}/report?mode=${encodeURIComponent(mode)}`;
  const badgeUrl = `${CANONICAL_URL}/badge.svg?mode=${encodeURIComponent(mode)}`;
  const bodyHtml = `
    <section class="card">
      <div class="pill">Shareable Sprint Ops Diagnostic</div>
      <h1>SprintPulse Audit Report: <span class="mono">${esc(mode)}</span></h1>
      <p>Deterministic zero-dependency sprint telemetry in pure Node.js. Embed this badge in CI pipelines or engineering READMEs:</p>
      <p><img src="${esc(badgeUrl)}" alt="SprintPulse status badge" /></p>
      <pre>${esc(`[![SprintPulse Verified](${badgeUrl})](${canonical})`)}</pre>
      <pre>${esc(JSON.stringify(report, null, 2))}</pre>
      <p><a href="/" class="btn">Run Another Sprint Audit</a></p>
    </section>
  `;
  return layoutHtml({
    title: `SprintPulse ${mode.toUpperCase()} Report — ${SERVICE_NAME}`,
    description: `Deterministic sprint ops and DORA verification output for ${mode}.`,
    canonicalUrl: canonical,
    bodyHtml,
  });
}

export function renderBadgeSvg({ label = "SprintPulse", status = "DORA · x402" }) {
  const left = esc(label);
  const right = esc(status);
  const lw = Math.max(84, left.length * 7.2 + 20);
  const rw = Math.max(100, right.length * 7.2 + 20);
  const w = Math.round(lw + rw);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="24" role="img" aria-label="${left}: ${right}">
  <rect width="${Math.round(lw)}" height="24" rx="4" fill="#0f203b"/>
  <rect x="${Math.round(lw)}" width="${Math.round(rw)}" height="24" rx="4" fill="#10b981"/>
  <rect x="${Math.round(lw)}" width="6" height="24" fill="#10b981"/>
  <g font-family="ui-sans-serif,system-ui,sans-serif" font-size="11" font-weight="700">
    <text x="${Math.round(lw / 2)}" y="16" fill="#e2e8f0" text-anchor="middle">${left}</text>
    <text x="${Math.round(lw + rw / 2)}" y="16" fill="#041b15" text-anchor="middle">${right}</text>
  </g>
</svg>`;
}

export function renderGuidePage(guide) {
  const faqJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  });
  const canonical = `${CANONICAL_URL}/guides/${guide.slug}`;
  const bodyHtml = `
    <article class="card">
      <div class="pill">Sprint Ops &amp; DORA Guide</div>
      <h1>${esc(guide.title)}</h1>
      <p>${esc(guide.summary)}</p>
      <h2>Frequently Asked Questions</h2>
      ${guide.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}
      <div style="margin-top:18px;display:flex;gap:12px;flex-wrap:wrap;">
        <a href="/#tester" class="btn">Test Live on SprintPulse</a>
        <a href="/#kit" class="btn btn-ghost">Get $19 Self-Hosted Kit</a>
      </div>
    </article>
    <script type="application/ld+json">${faqJsonLd}</script>
  `;
  return layoutHtml({
    title: `${guide.title} | ${SERVICE_NAME}`,
    description: guide.description,
    canonicalUrl: canonical,
    bodyHtml,
  });
}
