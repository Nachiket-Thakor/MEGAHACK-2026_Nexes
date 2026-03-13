// src/pages/Verify.js
import React, { useState } from "react";
import { verifyHash } from "../utils/api";
import { Search } from "lucide-react";

export default function Verify() {
  const [hash,   setHash]   = useState("");
  const [result, setResult] = useState(null);
  const [loading,setLoading]= useState(false);
  const [error,  setError]  = useState("");

  const go = async () => {
    if(!hash.trim()) return;
    setLoading(true); setResult(null); setError("");
    try { setResult(await verifyHash(hash.trim())); }
    catch(e) { setError("Verification failed: "+(e.response?.data?.error||e.message)); }
    finally   { setLoading(false); }
  };

  return (
    <div>
      <h1 className="page-title"><span>Verify</span> Hash Integrity</h1>
      <p style={{color:"#6b7fa3",marginBottom:24,maxWidth:580,lineHeight:1.7}}>
        Enter a SHA-256 snapshot hash to verify whether it has been anchored on the Ethereum Sepolia blockchain. This proves the system was operating cleanly at the time of anchoring.
      </p>
      <div className="input-row">
        <input type="text" placeholder="Enter SHA-256 hash (64 hex characters)…" value={hash}
          onChange={e=>setHash(e.target.value)} onKeyDown={e=>e.key==="Enter"&&go()}/>
        <button className="btn btn-cyan" onClick={go} disabled={loading} style={{display:"flex",alignItems:"center",gap:6}}>
          <Search size={13}/>{loading?"Verifying…":"Verify"}
        </button>
      </div>
      {error && <div className="verify-box unverified"><p style={{color:"#f87171"}}>{error}</p></div>}
      {result && (
        <div className={`verify-box ${result.verified?"verified":"unverified"}`}>
          <div style={{fontSize:48,marginBottom:12}}>{result.verified?"✅":"❌"}</div>
          <h2 style={{marginBottom:8,color:result.verified?"#34d399":"#f87171"}}>
            {result.verified?"Hash Verified — On-Chain":"Hash Not Found"}
          </h2>
          <p style={{color:"#6b7fa3",marginBottom:16,lineHeight:1.7}}>
            {result.verified
              ? "This hash is anchored on Ethereum Sepolia. The system was verified clean at the time of anchoring."
              : "This hash has not been anchored on-chain yet."}
          </p>
          <div className="mono" style={{background:"#050810",padding:12,borderRadius:8,fontSize:11,wordBreak:"break-all",color:"#6b7fa3"}}>
            {result.hash}
          </div>
          {result.verified && (
            <p style={{marginTop:12}}>
              <a href="https://sepolia.etherscan.io/" target="_blank" rel="noreferrer" style={{color:"#4f8ef7"}}>
                View on Sepolia Etherscan →
              </a>
            </p>
          )}
        </div>
      )}
      <div style={{marginTop:40}}>
        <h3 style={{marginBottom:12,color:"#6b7fa3",fontSize:12,textTransform:"uppercase",letterSpacing:".6px"}}>How It Works</h3>
        <div className="timeline">
          {[
            ["Agent collects system events","Processes, files, network, logins"],
            ["SHA-256 hash computed","Fingerprint of complete snapshot JSON"],
            ["Transmitted to backend","TLS 1.3 encrypted, validated server-side"],
            ["Stored in Firebase","Metadata, hash, timestamps"],
            ["Anchored on Ethereum","bytes32 hash stored in smart contract — immutable"],
            ["Auditable forever","Anyone can verify the hash on-chain"],
          ].map(([t,s],i)=>(
            <div className="timeline-item" key={i}>
              <div className="detail"><strong>{t}</strong></div>
              <div className="time">{s}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
