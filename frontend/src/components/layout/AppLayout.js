// src/components/layout/AppLayout.js
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import { LoadingCenter } from '../common';

export default function AppLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100vh' }}><LoadingCenter /></div>;
  if (!user)   return <Navigate to="/login" state={{ from: location }} replace />;

  // Citizens go to their own portal
  if (user.role === 'citizen' && !location.pathname.startsWith('/citizen')) {
    return <Navigate to="/citizen" replace />;
  }

  return (
    <div className="app-wrapper">
      <Sidebar />
      <div className="main-area">
        <div style={{ display:'flex', alignItems:'center', padding:'0 1.75rem', height:'64px', background:'var(--navy2)', borderBottom:'1px solid var(--border)', gap:'1rem' }}>
          <div style={{ flex:1 }}>
            <div className="page-title" id="topbar-title">COPS</div>
            <div className="page-sub" id="topbar-clock"></div>
          </div>
          <ClockWidget />
        </div>
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

function ClockWidget() {
  const [time, setTime] = React.useState(new Date());
  React.useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ textAlign:'right' }}>
      <div style={{ fontSize:'.78rem', color:'#e2e8f0', fontWeight:600 }}>
        {time.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}
      </div>
      <div style={{ fontSize:'.7rem', color:'var(--muted)', fontFamily:'monospace' }}>
        {time.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}
      </div>
    </div>
  );
}

// ── Protected route by role ───────────────────────────
export function RoleGuard({ roles, children }) {
  const { user } = useAuth();
  if (!user || (roles && !roles.includes(user.role))) {
    return (
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'55vh', gap:'1rem', color:'var(--muted)', textAlign:'center' }}>
        <div style={{ fontSize:'3rem' }}>🚫</div>
        <div style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:'1.6rem', fontWeight:700, color:'#f87171' }}>Access Denied</div>
        <div style={{ fontSize:'.88rem', maxWidth:'360px' }}>
          Your role <strong style={{ color:'var(--accent)' }}>{user?.role}</strong> does not have permission to view this page.
        </div>
      </div>
    );
  }
  return children;
}
