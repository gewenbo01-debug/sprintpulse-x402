/**
 * 5-Chain EVM USDC/USDT Transfer Verifier + HMAC-SHA256 Kit Token + Pure-Node ZIP Builder.
 */

import crypto from "node:crypto";
import { EVM_PAYMENT_CHAINS, LICENSE_SIGNING_SECRET, PAY_TO_ADDRESS, PRICING } from "./config.js";
import { buildSampleKitFiles, buildSprintPulseKitFiles } from "./kitFiles.js";

const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function buildZipBuffer(files = buildSprintPulseKitFiles(), rootDir = "sprintpulse-ops-kit/") {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBuf = Buffer.from(`${rootDir}${file.name}`, "utf8");
    const dataBuf = Buffer.from(file.content, "utf8");
    const crc = crc32(dataBuf);

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0x5421, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(dataBuf.length, 18);
    local.writeUInt32LE(dataBuf.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0x5421, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(dataBuf.length, 20);
    central.writeUInt32LE(dataBuf.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);

    localParts.push(local, dataBuf);
    centralParts.push(central);
    offset += local.length + dataBuf.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

export function buildSampleZipBuffer() {
  return buildZipBuffer(buildSampleKitFiles(), "sprintpulse-sample-kit/");
}

export function getKitManifest() {
  const files = buildSprintPulseKitFiles();
  return {
    kitId: "sprintpulse-ops-kit-v1.0",
    priceUsd: PRICING.kitUsd,
    filesCount: files.length,
    files: files.map((f) => ({ name: f.name, bytes: Buffer.byteLength(f.content, "utf8") })),
  };
}

export function signKitToken({ txHash, chain, symbol, amountUsd, ttlSec = 86400 * 30 }) {
  const payload = {
    txHash,
    chain,
    symbol,
    amountUsd,
    exp: Math.floor(Date.now() / 1000) + ttlSec,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", LICENSE_SIGNING_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyKitToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) {
    return { valid: false, reason: "Malformed kit token" };
  }
  const [encoded, sig] = token.split(".", 2);
  const expectedSig = crypto.createHmac("sha256", LICENSE_SIGNING_SECRET).update(encoded).digest("base64url");
  if (sig.length !== expectedSig.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return { valid: false, reason: "Invalid token signature" };
  }
  const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  if (payload.exp < Math.floor(Date.now() / 1000)) {
    return { valid: false, reason: "Kit token expired" };
  }
  return { valid: true, payload };
}

export function evaluateTransferReceipt({ receipt, chainKey, minUsd = PRICING.kitUsd }) {
  if (!receipt || receipt.status !== "0x1") {
    return { ok: false, reason: "Transaction receipt failed or not mined yet." };
  }
  const chain = EVM_PAYMENT_CHAINS[chainKey];
  if (!chain) return { ok: false, reason: `Unsupported chain: ${chainKey}` };
  const targetPadded = `0x${"0".repeat(24)}${PAY_TO_ADDRESS.slice(2).toLowerCase()}`;

  for (const log of receipt.logs || []) {
    const addr = String(log.address || "").toLowerCase();
    const topics = log.topics || [];
    if (String(topics[0] || "").toLowerCase() !== TRANSFER_TOPIC) continue;
    if (String(topics[2] || "").toLowerCase() !== targetPadded) continue;

    for (const [symbol, meta] of Object.entries(chain.tokens)) {
      if (addr === meta.address.toLowerCase()) {
        const rawAmt = BigInt(log.data || "0x0");
        const usd = Number(rawAmt) / 10 ** meta.decimals;
        if (usd + 1e-6 >= minUsd) {
          return { ok: true, chain: chainKey, symbol, amountUsd: Math.round(usd * 100) / 100 };
        }
        return { ok: false, reason: `Transferred ${usd} ${symbol}, below required $${minUsd}.` };
      }
    }
  }
  return { ok: false, reason: "No matching USDC/USDT Transfer to treasury address found in logs." };
}

async function fetchRpcReceipt(rpcUrl, txHash) {
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getTransactionReceipt", params: [txHash] }),
  });
  const data = await res.json();
  return data.result || null;
}

export async function verifyOnChainStablecoinOrder({ chain = "base", txHash }) {
  const chainKey = String(chain || "base").toLowerCase();
  if (!EVM_PAYMENT_CHAINS[chainKey]) {
    return { ok: false, status: 400, error: `Unsupported chain '${chain}'. Use base, arbitrum, optimism, polygon, or ethereum.` };
  }
  if (!/^0x[a-fA-F0-9]{64}$/.test(String(txHash || "").trim())) {
    return { ok: false, status: 400, error: "Invalid EVM transaction hash (expected 0x + 64 hex chars)." };
  }
  const cleanHash = String(txHash).trim();
  const rpcList = EVM_PAYMENT_CHAINS[chainKey].rpcUrls || [EVM_PAYMENT_CHAINS[chainKey].rpcUrl];
  let receipt = null;
  for (const rpc of rpcList) {
    try {
      receipt = await fetchRpcReceipt(rpc, cleanHash);
      if (receipt) break;
    } catch {
      // Try next RPC
    }
  }
  if (!receipt) {
    return { ok: false, status: 404, error: "Transaction receipt not found yet on selected chain." };
  }
  const verdict = evaluateTransferReceipt({ receipt, chainKey, minUsd: PRICING.kitUsd });
  if (!verdict.ok) {
    return { ok: false, status: 402, error: verdict.reason };
  }
  const token = signKitToken({ txHash: cleanHash, chain: chainKey, symbol: verdict.symbol, amountUsd: verdict.amountUsd });
  return {
    ok: true,
    status: 200,
    chain: chainKey,
    symbol: verdict.symbol,
    amountUsd: verdict.amountUsd,
    downloadUrl: `/api/download-kit?token=${encodeURIComponent(token)}`,
    token,
  };
}
