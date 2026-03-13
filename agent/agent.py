#!/usr/bin/env python3
"""TrustSentinel — Monitoring Agent"""
import os, platform, time, socket, hashlib, json, psutil, requests

BACKEND  = os.getenv("BACKEND_URL", "http://localhost:4000")
AGENT_ID = os.getenv("AGENT_ID", socket.gethostname())
INTERVAL = int(os.getenv("INTERVAL", "10"))

def collect():
    procs = [{"pid":p.pid,"name":p.name(),"user":p.username()}
             for p in psutil.process_iter(["pid","name","username"])
             if p.info["name"]][:20]
    conns = []
    try:
        conns = [{"laddr":str(c.laddr),"raddr":str(c.raddr),"status":c.status}
                 for c in psutil.net_connections(kind="inet") if c.status=="ESTABLISHED"][:10]
    except: pass
    return {
        "agent_id":  AGENT_ID,
        "hostname":  socket.gethostname(),
        "platform":  platform.system() + " " + platform.release(),
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "processes": procs,
        "connections": conns,
        "cpu_percent": psutil.cpu_percent(interval=1),
        "memory_percent": psutil.virtual_memory().percent,
    }

def send(snapshot):
    raw  = json.dumps(snapshot, sort_keys=True)
    h    = hashlib.sha256(raw.encode()).hexdigest()
    resp = requests.post(f"{BACKEND}/api/record", json={**snapshot, "hash": h}, timeout=15)
    return resp.json()

print(f"[TrustSentinel Agent] ID={AGENT_ID} | Backend={BACKEND} | Interval={INTERVAL}s")
while True:
    try:
        snap = collect()
        res  = send(snap)
        tx   = res.get("blockchainTx",{})
        print(f"[{snap['timestamp']}] Hash={res.get('serverHash','?')[:16]}… "
              f"| Chain={'✓ '+tx.get('txHash','')[:10]+'…' if tx else 'pending'}")
    except Exception as e:
        print(f"[ERROR] {e}")
    time.sleep(INTERVAL)
