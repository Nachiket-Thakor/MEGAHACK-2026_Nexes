// src/components/ProtectedRoute.js
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{
      minHeight:"100vh", display:"flex", alignItems:"center",
      justifyContent:"center", background:"#050810",
      color:"#6ee7f7", fontFamily:"'Outfit',sans-serif", fontSize:18, gap:12
    }}>
      <div style={{
        width:20, height:20, border:"2px solid #6ee7f7",
        borderTopColor:"transparent", borderRadius:"50%",
        animation:"spin 1s linear infinite"
      }}/>
      Loading TrustSentinel…
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
