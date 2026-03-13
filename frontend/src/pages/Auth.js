// src/pages/Auth.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, register } from "../utils/auth";
import "./Auth.css";

function friendly(code) {
  const map = {
    "auth/user-not-found":       "No account found with this email.",
    "auth/wrong-password":       "Incorrect password.",
    "auth/email-already-in-use": "Email already registered. Please login.",
    "auth/weak-password":        "Password must be at least 6 characters.",
    "auth/invalid-email":        "Invalid email address.",
    "auth/invalid-credential":   "Invalid email or password.",
  };
  return map[code] || "Something went wrong. Please try again.";
}

export default function Auth() {
  const [mode,     setMode]     = useState("login");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [role,     setRole]     = useState("user");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const nav = useNavigate();

  const submit = async () => {
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true); setError("");
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(email, password, role);
      }
      nav("/dashboard");
    } catch (e) {
      setError(friendly(e.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      {/* Background */}
      <div className="auth-bg">
        <div className="auth-orb o1"/><div className="auth-orb o2"/>
        <div className="auth-grid-bg"/>
      </div>

      {/* Left panel */}
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-brand">
            <span className="auth-brand-icon">⬡</span>
            <span className="auth-brand-name">TrustSentinel</span>
          </div>
          <h1 className="auth-left-title">
            Prove the<br/><span className="auth-grad">impossible.</span>
          </h1>
          <p className="auth-left-sub">
            Blockchain-anchored cybersecurity that creates cryptographically verifiable proof of clean system operation.
          </p>
          <div className="auth-features">
            {[
              {icon:"⛓", t:"Ethereum Blockchain", d:"Immutable, tamper-proof records"},
              {icon:"🔒", t:"SHA-256 Hashing",     d:"Military-grade cryptography"},
              {icon:"⚡", t:"Real-Time Monitoring",d:"10-second snapshot intervals"},
            ].map(f=>(
              <div className="auth-feature" key={f.t}>
                <div className="auth-feature-icon">{f.icon}</div>
                <div>
                  <div className="auth-feature-title">{f.t}</div>
                  <div className="auth-feature-desc">{f.d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="auth-right">
        <div className="auth-card">
          <h2 className="auth-title">
            {mode === "login" ? "Welcome back" : "Create account"}
          </h2>
          <p className="auth-subtitle">
            {mode === "login"
              ? "Sign in to your security dashboard"
              : "Join the blockchain security platform"}
          </p>

          {/* Toggle */}
          <div className="auth-toggle">
            <button className={mode==="login"?"active":""} onClick={()=>{setMode("login");setError("");}}>Login</button>
            <button className={mode==="register"?"active":""} onClick={()=>{setMode("register");setError("");}}>Register</button>
          </div>

          {/* Fields */}
          <div className="auth-fields">
            <div className="auth-field">
              <label>Email Address</label>
              <input type="email" placeholder="you@example.com" value={email}
                onChange={e=>setEmail(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&submit()} />
            </div>
            <div className="auth-field">
              <label>Password</label>
              <input type="password" placeholder="••••••••" value={password}
                onChange={e=>setPassword(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&submit()} />
            </div>

            {mode==="register" && (
              <div className="auth-field">
                <label>Account Type</label>
                <div className="role-row">
                  <button className={`role-card ${role==="user"?"active":""}`} onClick={()=>setRole("user")}>
                    <div className="role-card-icon">👤</div>
                    <div className="role-card-name">User</div>
                    <div className="role-card-desc">View & verify</div>
                  </button>
                  <button className={`role-card ${role==="admin"?"active":""}`} onClick={()=>setRole("admin")}>
                    <div className="role-card-icon">🛡</div>
                    <div className="role-card-name">Admin</div>
                    <div className="role-card-desc">Full access</div>
                  </button>
                </div>
              </div>
            )}

            {error && <div className="auth-error">⚠️ {error}</div>}

            <button className="auth-submit" onClick={submit} disabled={loading}>
              {loading ? "Please wait…" : mode==="login" ? "Sign In →" : "Create Account →"}
            </button>
          </div>

          <p className="auth-switch">
            {mode==="login"
              ? <>No account? <span onClick={()=>setMode("register")}>Register here</span></>
              : <>Have an account? <span onClick={()=>setMode("login")}>Sign in</span></>}
          </p>
        </div>
      </div>
    </div>
  );
}
