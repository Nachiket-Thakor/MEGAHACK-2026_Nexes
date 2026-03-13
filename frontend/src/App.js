// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Landing   from "./pages/Landing";
import Auth      from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Records   from "./pages/Records";
import Verify    from "./pages/Verify";
import Agents    from "./pages/Agents";
import { LayoutDashboard, ShieldCheck, Database, Cpu, LogOut, User, Shield } from "lucide-react";
import "./App.css";

function Sidebar() {
  const { user, role, logout } = useAuth();
  const links = [
    { to:"/dashboard", label:"Dashboard", icon:LayoutDashboard },
    { to:"/records",   label:"Records",   icon:Database        },
    { to:"/verify",    label:"Verify",    icon:ShieldCheck     },
    { to:"/agents",    label:"Agents",    icon:Cpu             },
  ];
  const initial = user?.email?.[0]?.toUpperCase() || "U";
  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">⬡</div>
        <div>
          <div className="sidebar-logo-text">TrustSentinel</div>
          <div className="sidebar-logo-tag">PROVE THE IMPOSSIBLE.</div>
        </div>
      </div>
      <ul>
        {links.map(({to,label,icon:Icon})=>(
          <li key={to}>
            <NavLink to={to} className={({isActive})=>isActive?"active":""}>
              <Icon size={16}/><span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initial}</div>
          <div>
            <div className="sidebar-user-name">{user?.email?.split("@")[0]}</div>
            <div className="sidebar-user-role">
              {role==="admin" ? "⚡ Admin" : "👤 User"}
            </div>
          </div>
        </div>
        <button className="sidebar-logout" onClick={logout} title="Logout">
          <LogOut size={15}/>
        </button>
      </div>
    </nav>
  );
}

function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar/>
      <main className="main-content">
        <Routes>
          <Route path="/dashboard" element={<Dashboard/>}/>
          <Route path="/records"   element={<Records/>}/>
          <Route path="/verify"    element={<Verify/>}/>
          <Route path="/agents"    element={<Agents/>}/>
          <Route path="*"          element={<Navigate to="/dashboard" replace/>}/>
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/"      element={<Landing/>}/>
          <Route path="/login" element={<Auth/>}/>
          <Route path="/*" element={
            <ProtectedRoute>
              <AppLayout/>
            </ProtectedRoute>
          }/>
        </Routes>
      </Router>
    </AuthProvider>
  );
}
