// backend/server.js
const express    = require("express");
const cors       = require("cors");
const crypto     = require("crypto");
const { ethers } = require("ethers");
const admin      = require("firebase-admin");
require("dotenv").config();

const app  = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json());

// ── Firebase ────────────────────────────────────────────────
let db = null;
try {
  const sa = require("./firebase-service-account.json");
  admin.initializeApp({ credential: admin.credential.cert(sa) });
  db = admin.firestore();
  console.log("[Firebase] Connected ✅");
} catch (e) {
  console.warn("[Firebase] Not configured — using in-memory store");
}

// In-memory fallback
const memStore = [];
async function saveRecord(data) {
  if (db) {
    const ref = await db.collection("records").add(data);
    return ref.id;
  }
  const id = crypto.randomUUID();
  memStore.push({ id, ...data });
  return id;
}
async function getRecords(limit = 50) {
  if (db) {
    const snap = await db.collection("records").orderBy("receivedAt","desc").limit(limit).get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }
  return [...memStore].reverse().slice(0, limit);
}

// ── Blockchain ──────────────────────────────────────────────
const ABI = [
  "function storeHash(bytes32 _hash) external",
  "function verifyHash(bytes32 _hash) external view returns (bool)",
  "event HashStored(bytes32 indexed hash, address indexed sender, uint256 timestamp)"
];
let contract = null;
try {
  const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  const wallet   = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
  contract       = new ethers.Contract(process.env.CONTRACT_ADDRESS, ABI, wallet);
  console.log("[Blockchain] Contract ready at", process.env.CONTRACT_ADDRESS);
} catch (e) {
  console.warn("[Blockchain] Not configured:", e.message);
}

// ── Routes ──────────────────────────────────────────────────
app.get("/health", (_, res) => res.json({
  status: "ok", service: "TrustSentinel Backend",
  firebase: !!db, blockchain: !!contract
}));

app.post("/api/record", async (req, res) => {
  try {
    const { agent_id, hash, platform, hostname, events } = req.body;
    if (!agent_id || !hash) return res.status(400).json({ error: "agent_id and hash required" });

    const serverHash = crypto.createHash("sha256")
      .update(hash + agent_id + Date.now()).digest("hex");
    const receivedAt = new Date().toISOString();

    let blockchainTx = null;
    if (contract) {
      try {
        const bytes32 = "0x" + serverHash.slice(0, 64);
        const tx = await contract.storeHash(bytes32);
        await tx.wait();
        blockchainTx = { txHash: tx.hash, blockNumber: tx.blockNumber };
      } catch (e) { console.warn("[Blockchain] TX failed:", e.message); }
    }

    const record = { agent_id, hash, serverHash, platform: platform||"unknown", hostname: hostname||agent_id, receivedAt, blockchainTx, eventCount: (events||[]).length };
    const id = await saveRecord(record);
    res.json({ success: true, id, serverHash, blockchainTx });
  } catch (e) {
    console.error("[POST /api/record]", e);
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/records", async (req, res) => {
  try {
    const records = await getRecords(parseInt(req.query.limit)||50);
    res.json({ records, count: records.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/api/stats", async (req, res) => {
  try {
    const records = await getRecords(1000);
    const agents  = new Set(records.map(r => r.agent_id)).size;
    const onChain = records.filter(r => r.blockchainTx).length;
    res.json({ totalRecords: records.length, uniqueAgents: agents, onChainAnchors: onChain });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/api/verify/:hash", async (req, res) => {
  try {
    const { hash } = req.params;
    if (contract) {
      const bytes32   = "0x" + hash.slice(0, 64);
      const verified  = await contract.verifyHash(bytes32);
      return res.json({ verified, hash });
    }
    const records  = await getRecords(1000);
    const verified = records.some(r => r.serverHash === hash || r.hash === hash);
    res.json({ verified, hash });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.listen(PORT, () => {
  console.log(`\n TrustSentinel Backend running on port ${PORT}`);
  console.log(` Health: http://localhost:${PORT}/health\n`);
});
