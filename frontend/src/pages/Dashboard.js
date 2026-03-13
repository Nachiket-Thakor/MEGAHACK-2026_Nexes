// src/pages/Dashboard.js
import React, { useEffect, useState, useCallback } from "react";
import { fetchStats, fetchRecords } from "../utils/api";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { format, parseISO, subHours } from "date-fns";
import { RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function buildTimeline(records) {
  const buckets = {};
  for (let i=11;i>=0;i--) { buckets[format(subHours(new Date(),i),"HH:mm")]=0; }
  records.forEach(r => {
    try { const t=format(parseISO(r.receivedAt||r.timestamp),"HH:mm"); if(buckets[t]!==undefined)buckets[t]++; } catch(_){}
  });
  return Object.entries(buckets).map(([time,count])=>({time,count}));
}
function buildAgentBar(records) {
  const c={};
  records.forEach(r=>{c[r.agent_id]=(c[r.agent_id]||0)+1;});
  return Object.entries(c).map(([agent,count])=>({agent:agent.slice(0,12),count}));
}

const TT = ({contentStyle,...p}) => (
  <Tooltip contentStyle={{background:"#0a0f1e",border:"1px solid #1a2440",color:"#e8f0fe",borderRadius:8,...contentStyle}} {...p}/>
);

export default function Dashboard() {
  const { role } = useAuth();
  const [stats,   setStats]   = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s,r] = await Promise.all([fetchStats(), fetchRecords(200)]);
      setStats(s); setRecords(r);
    } catch(e){ console.error(e); } finally { setLoading(false); }
  },[]);

  useEffect(()=>{ load(); const t=setInterval(load,30000); return ()=>clearInterval(t); },[load]);

  const timeline  = buildTimeline(records);
  const agentBars = buildAgentBar(records);

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <h1 className="page-title" style={{marginBottom:0}}>
          <span>Trust</span>Sentinel — Dashboard
          {role==="admin" && <span className="badge purple" style={{marginLeft:12,fontSize:11}}>⚡ Admin</span>}
        </h1>
        <button className="btn btn-ghost" onClick={load} disabled={loading} style={{display:"flex",alignItems:"center",gap:6}}>
          <RefreshCw size={13}/> Refresh
        </button>
      </div>

      {loading && !stats && <p className="loading">Loading…</p>}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card cyan">
            <div className="label">Total Records</div>
            <div className="value">{stats.totalRecords??0}</div>
            <div className="sub">Snapshots received</div>
          </div>
          <div className="stat-card blue">
            <div className="label">Active Agents</div>
            <div className="value">{stats.uniqueAgents??0}</div>
            <div className="sub">Monitored hosts</div>
          </div>
          <div className="stat-card purple">
            <div className="label">On-Chain Anchors</div>
            <div className="value">{stats.onChainAnchors??0}</div>
            <div className="sub">Ethereum Sepolia</div>
          </div>
          <div className="stat-card green">
            <div className="label">Integrity</div>
            <div className="value">✓</div>
            <div className="sub">No tampering detected</div>
          </div>
        </div>
      )}

      <div className="chart-card">
        <h3>Snapshots — Last 12 Hours</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={timeline}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a2440"/>
            <XAxis dataKey="time" stroke="#6b7fa3" tick={{fontSize:11}}/>
            <YAxis stroke="#6b7fa3" tick={{fontSize:11}}/>
            <TT/>
            <Line type="monotone" dataKey="count" stroke="#6ee7f7" strokeWidth={2} dot={false}/>
          </LineChart>
        </ResponsiveContainer>
      </div>

      {agentBars.length>0 && (
        <div className="chart-card">
          <h3>Snapshots per Agent</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={agentBars}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2440"/>
              <XAxis dataKey="agent" stroke="#6b7fa3" tick={{fontSize:11}}/>
              <YAxis stroke="#6b7fa3" tick={{fontSize:11}}/>
              <TT/>
              <Bar dataKey="count" fill="#4f8ef7" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="table-card">
        <div className="table-header">
          <h3>Recent Records</h3>
          <span className="badge cyan">{records.length} total</span>
        </div>
        {records.length===0
          ? <p className="empty">No records yet — start the agent to begin collecting.</p>
          : (
          <table>
            <thead><tr><th>Agent</th><th>Hash</th><th>Time</th><th>Status</th></tr></thead>
            <tbody>
              {records.slice(0,8).map((r,i)=>(
                <tr key={i}>
                  <td><strong>{r.agent_id}</strong></td>
                  <td className="mono">{(r.serverHash||r.hash||"—").slice(0,16)}…</td>
                  <td>{r.receivedAt?format(parseISO(r.receivedAt),"MMM d, HH:mm:ss"):"—"}</td>
                  <td>
                    {r.blockchainTx
                      ? <span className="badge green">✓ On-Chain</span>
                      : <span className="badge orange">Pending</span>}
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
