// src/pages/Landing.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Landing.css";

function Particle({ style }) { return <div className="ts-particle" style={style} />; }

function BlocksViz() {
  const blocks = [
    { id:"#001", ok:true  },
    { id:"#002", ok:true  },
    { id:"#003", ok:false },
    { id:"#004", ok:true  },
    { id:"#005", ok:true  },
  ];
  return (
    <div className="ts-terminal">
      <div className="ts-term-bar">
        <span className="ts-dot r"/><span className="ts-dot y"/><span className="ts-dot g"/>
        <span className="ts-term-title">trustsentinel — /sentinel</span>
      </div>
      <div className="ts-blocks">
        {blocks.map((b,i) => (
          <React.Fragment key={b.id}>
            <div className={`ts-block ${b.ok ? "ok" : "alert"}`}>
              <div className="ts-block-icon">{b.ok ? "✓" : "⚠"}</div>
              <div className="ts-block-id">{b.id}</div>
              <div className="ts-block-lbl">{b.ok ? "Clean" : "Event"}</div>
            </div>
            {i < blocks.length-1 && <div className="ts-arrow">→</div>}
          </React.Fragment>
        ))}
      </div>
      <div className="ts-term-caption">
        Blockchain-anchored proof &nbsp;•&nbsp; SHA-256 verified &nbsp;•&nbsp; Immutable forever
      </div>
    </div>
  );
}

function Counter({ target, suffix="" }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let v = 0; const step = Math.ceil(target/60);
    const t = setInterval(() => { v += step; if(v>=target){setN(target);clearInterval(t);}else setN(v); }, 20);
    return () => clearInterval(t);
  }, [target]);
  return <span>{n.toLocaleString()}{suffix}</span>;
}

export default function Landing() {
  const nav = useNavigate();
  const particles = Array.from({length:18},(_,i)=>({
    left:`${Math.random()*100}%`, top:`${Math.random()*100}%`,
    width:`${Math.random()*3+1}px`, height:`${Math.random()*3+1}px`,
    animationDelay:`${Math.random()*6}s`, animationDuration:`${Math.random()*8+6}s`,
  }));

  return (
    <div className="ts-land">
      <div className="ts-grid"/>
      <div className="ts-glow g1"/><div className="ts-glow g2"/>
      {particles.map((p,i) => <Particle key={i} style={p}/>)}

      {/* Nav */}
      <nav className="ts-nav">
        <div className="ts-nav-logo">
          <div className="ts-nav-icon">⬡</div>
          <span>TrustSentinel</span>
        </div>
        <div className="ts-nav-links">
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <button className="ts-nav-btn" onClick={()=>nav("/login")}>Launch App →</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="ts-hero">
        <div className="ts-badge">
          <span className="ts-badge-dot"/>
          Blockchain-Anchored Cybersecurity
        </div>
        <h1 className="ts-hero-title">
          Prove the<br/><span className="ts-grad">impossible.</span>
        </h1>
        <p className="ts-hero-sub">
          The world's first system that creates cryptographically verifiable proof<br/>
          of <span className="ts-hl">absence of compromise</span> — not just detection of attacks.
        </p>
        <div className="ts-hero-btns">
          <button className="ts-btn-primary" onClick={()=>nav("/login")}>Get Started →</button>
          <button className="ts-btn-ghost"   onClick={()=>nav("/login")}>View Dashboard ›</button>
        </div>
        <BlocksViz/>
      </section>

      {/* Stats */}
      <section className="ts-stats" id="stats">
        {[
          { n:98432,  s:"",  lbl:"Snapshots Anchored",  c:"cyan"   },
          { n:247,    s:"",  lbl:"Agents Monitored",    c:"blue"   },
          { n:100,    s:"%", lbl:"Tamper-Proof Rate",   c:"green"  },
          { n:10,     s:"s", lbl:"Snapshot Interval",   c:"purple" },
        ].map(({n,s,lbl,c})=>(
          <div className="ts-stat" key={lbl}>
            <div className={`ts-stat-num ${c}`}><Counter target={n} suffix={s}/></div>
            <div className="ts-stat-lbl">{lbl}</div>
          </div>
        ))}
      </section>

      {/* How */}
      <section className="ts-how" id="how">
        <div className="ts-section-tag">HOW IT WORKS</div>
        <h2 className="ts-section-title">From Event to <span className="ts-grad">Immutable Proof</span></h2>
        <div className="ts-steps">
          {[
            {n:"01", icon:"🖥", t:"Agent Monitors",      d:"Lightweight Python agent watches processes, files, logins & network connections every 10 seconds."},
            {n:"02", icon:"#️⃣", t:"SHA-256 Hash",        d:"Every snapshot gets a unique fingerprint using the same algorithm that secures Bitcoin."},
            {n:"03", icon:"📡", t:"Secure Transmission", d:"Encrypted via TLS 1.3 HTTPS to the backend server for validation and double-hashing."},
            {n:"04", icon:"⛓", t:"Blockchain Anchor",   d:"The 32-byte hash is written permanently to Ethereum. Nobody can delete or modify it."},
            {n:"05", icon:"✅", t:"Verify Anytime",      d:"Anyone can paste a hash and instantly verify it exists on-chain — proof of clean operation."},
          ].map((s,i,arr)=>(
            <React.Fragment key={s.n}>
              <div className="ts-step">
                <div className="ts-step-n">{s.n}</div>
                <div className="ts-step-icon">{s.icon}</div>
                <h3>{s.t}</h3><p>{s.d}</p>
              </div>
              {i<arr.length-1 && <div className="ts-step-arr">⟶</div>}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="ts-features" id="features">
        <div className="ts-section-tag">FEATURES</div>
        <h2 className="ts-section-title">Built for <span className="ts-grad">Digital Trust</span></h2>
        <div className="ts-feat-grid">
          {[
            {icon:"🔒",t:"Tamper-Proof Records",      d:"Once anchored on Ethereum, records are mathematically impossible to alter or delete — forever."},
            {icon:"⚡",t:"Real-Time Monitoring",      d:"Live dashboard updates every 10 seconds with fresh snapshots from all monitored agents."},
            {icon:"🔍",t:"Instant Verification",      d:"Paste any SHA-256 hash and verify its existence on the Ethereum blockchain instantly."},
            {icon:"📊",t:"Compliance Reports",        d:"Auto-generate audit-ready reports proving clean system operation for any time period."},
            {icon:"🌐",t:"Multi-Agent Support",       d:"Monitor hundreds of machines simultaneously from a single unified dashboard."},
            {icon:"🛡",t:"Negative Evidence Security",d:"The world's first system that proves the ABSENCE of cyber incidents — not just their detection."},
          ].map(f=>(
            <div className="ts-feat" key={f.t}>
              <div className="ts-feat-icon">{f.icon}</div>
              <h3>{f.t}</h3><p>{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section className="ts-compare">
        <div className="ts-compare-inner">
          <div className="ts-section-tag">THE INNOVATION</div>
          <h2 className="ts-section-title">Negative Evidence <span className="ts-grad">Security</span></h2>
          <p className="ts-compare-sub">Traditional security only answers <em>"Were we attacked?"</em><br/>TrustSentinel answers <em>"Can we prove we were NOT attacked?"</em></p>
          <div className="ts-compare-cols">
            <div className="ts-compare-col bad">
              <div className="ts-compare-title">❌ Traditional</div>
              <ul>
                <li>Detects attacks after they happen</li>
                <li>Logs can be deleted or modified</li>
                <li>Cannot prove clean operation</li>
                <li>Reactive cybersecurity</li>
              </ul>
            </div>
            <div className="ts-compare-vs">VS</div>
            <div className="ts-compare-col good">
              <div className="ts-compare-title">✅ TrustSentinel</div>
              <ul>
                <li>Proves absence of incidents</li>
                <li>Blockchain records are immutable</li>
                <li>Verifiable proof of clean operation</li>
                <li>Proactive trust generation</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Tech */}
      <section className="ts-tech">
        <div className="ts-section-tag">TECH STACK</div>
        <h2 className="ts-section-title">Industry-Grade <span className="ts-grad">Technology</span></h2>
        <div className="ts-pills">
          {["Python 3","Node.js","Express.js","React 18","Solidity 0.8.20","Ethereum Sepolia","Firebase","SHA-256","TLS 1.3","Ethers.js","Hardhat","Recharts"].map(t=>(
            <div className="ts-pill" key={t}>{t}</div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="ts-cta">
        <div className="ts-cta-glow"/>
        <h2>Ready to <span className="ts-grad">Prove the Impossible?</span></h2>
        <p>Start monitoring your infrastructure with cryptographic proof today.</p>
        <button className="ts-btn-primary ts-btn-lg" onClick={()=>nav("/login")}>Get Started Free →</button>
      </section>

      {/* Footer */}
      <footer className="ts-footer">
        <div className="ts-footer-logo"><span className="ts-nav-icon">⬡</span> TrustSentinel</div>
        <p>Built by Team Cyber Nemesis &nbsp;|&nbsp; ADCET HAC-KATHON Season 3</p>
        <p style={{marginTop:6,fontSize:11,opacity:.3}}>Track: Blockchain Technology / Cyber Security</p>
      </footer>
    </div>
  );
}
