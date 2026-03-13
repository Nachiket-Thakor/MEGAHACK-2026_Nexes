// src/pages/Agents.js
import React, { useEffect, useState } from "react";
import { fetchRecords } from "../utils/api";
import { formatDistanceToNow, parseISO } from "date-fns";
import { Cpu, Activity, Clock, Shield } from "lucide-react";

function buildAgents(records) {
  const m={};
  records.forEach(r=>{
    const id=r.agent_id;
    if(!m[id]) m[id]={id,platform:r.platform||"—",hostname:r.hostname||id,count:0,lastSeen:null,anchored:0};
    m[id].count++;
    const t=r.receivedAt||r.timestamp;
    if(!m[id].lastSeen||t>m[id].lastSeen) m[id].lastSeen=t;
    if(r.blockchainTx) m[id].anchored++;
  });
  return Object.values(m).sort((a,b)=>b.lastSeen>a.lastSeen?1:-1);
}
function isOnline(ls) { return ls && new Date()-parseISO(ls)<5*60*1000; }

export default function Agents() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(()=>{ fetchRecords(500).then(r=>{setRecords(r);setLoading(false);}).catch(()=>setLoading(false)); },[]);
  const agents = buildAgents(records);

  return (
    <div>
      <h1 className="page-title">Monitored <span>Agents</span></h1>
      {loading ? <p className="loading">Loading agent data…</p>
        : agents.length===0 ? <p className="empty">No agents detected. Deploy the agent to a host machine to begin.</p>
        : (
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:16}}>
          {agents.map(a=>(
            <div key={a.id} className="stat-card" style={{gap:12}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <Cpu size={16} color="#4f8ef7"/>
                  <strong style={{fontSize:14}}>{a.hostname}</strong>
                </div>
                <span className={`badge ${isOnline(a.lastSeen)?"green":"orange"}`}>
                  {isOnline(a.lastSeen)?"● Online":"○ Offline"}
                </span>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                <div>
                  <div style={{fontSize:11,color:"#6b7fa3",marginBottom:2}}><Activity size={10} style={{marginRight:3}}/>Snapshots</div>
                  <strong style={{color:"#6ee7f7"}}>{a.count}</strong>
                </div>
                <div>
                  <div style={{fontSize:11,color:"#6b7fa3",marginBottom:2}}><Shield size={10} style={{marginRight:3}}/>On-Chain</div>
                  <strong style={{color:"#a78bfa"}}>{a.anchored}</strong>
                </div>
              </div>
              <div style={{fontSize:12,color:"#6b7fa3"}}>
                <Clock size={11} style={{marginRight:4,verticalAlign:"middle"}}/>
                {a.lastSeen?`Last seen ${formatDistanceToNow(parseISO(a.lastSeen))} ago`:"Never seen"}
              </div>
              <div style={{background:"#050810",borderRadius:6,padding:"8px 10px",fontSize:11,color:"#6b7fa3",fontFamily:"monospace"}}>
                Platform: {a.platform}<br/>Agent ID: {a.id}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
