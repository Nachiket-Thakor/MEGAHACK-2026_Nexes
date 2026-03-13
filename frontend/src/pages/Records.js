// src/pages/Records.js
import React, { useEffect, useState } from "react";
import { fetchRecords } from "../utils/api";
import { format, parseISO } from "date-fns";

export default function Records() {
  const [records, setRecords] = useState([]);
  const [search,  setSearch]  = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(()=>{ fetchRecords(100).then(r=>{setRecords(r);setLoading(false);}).catch(()=>setLoading(false)); },[]);
  const filtered = records.filter(r=>!search||r.agent_id?.toLowerCase().includes(search.toLowerCase())||(r.serverHash||"").includes(search));
  return (
    <div>
      <h1 className="page-title">All <span>Records</span></h1>
      <div className="input-row">
        <input type="search" placeholder="Search by agent ID or hash…" value={search} onChange={e=>setSearch(e.target.value)}/>
      </div>
      <div className="table-card">
        <div className="table-header">
          <h3>Security Snapshots</h3>
          <span className="badge cyan">{filtered.length} records</span>
        </div>
        {loading ? <p className="loading" style={{padding:24}}>Loading…</p>
          : filtered.length===0 ? <p className="empty">No records found.</p>
          : (
          <table>
            <thead><tr><th>#</th><th>Agent</th><th>SHA-256 Hash</th><th>Platform</th><th>Received</th><th>Status</th></tr></thead>
            <tbody>
              {filtered.map((r,i)=>(
                <tr key={r.id||i}>
                  <td className="mono" style={{color:"#6b7fa3"}}>{i+1}</td>
                  <td><strong>{r.agent_id}</strong></td>
                  <td className="mono" title={r.serverHash}>{(r.serverHash||r.hash||"—").slice(0,22)}…</td>
                  <td>{r.platform||"—"}</td>
                  <td>{r.receivedAt?format(parseISO(r.receivedAt),"MMM d yyyy, HH:mm:ss"):"—"}</td>
                  <td>
                    {r.blockchainTx
                      ? <a href={`https://sepolia.etherscan.io/tx/${r.blockchainTx.txHash}`} target="_blank" rel="noreferrer"><span className="badge green">✓ On-Chain</span></a>
                      : <span className="badge orange">Local Only</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
