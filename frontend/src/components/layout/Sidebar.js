// src/components/layout/Sidebar.js
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ROLE_META = {
  admin:             { label:'Administrator',      color:'#f87171' },
  sho:               { label:'Station In-Charge',  color:'#fbbf24' },
  officer:           { label:'Police Officer',     color:'#60a5fa' },
  traffic_inspector: { label:'Traffic Inspector',  color:'#34d399' },
  magistrate:        { label:'Magistrate',         color:'#a78bfa' },
  citizen:           { label:'Citizen',            color:'#94a3b8' },
};

const NAV = [
  { section:'Overview' },
  { id:'dashboard',    path:'/dashboard',    icon:'▣',  label:'Dashboard' },
  { id:'notif',        path:'/notifications',icon:'🔔', label:'Notifications' },

  { section:'Admin', roles:['admin'] },
  { id:'admin-users',  path:'/admin/users',  icon:'👥', label:'User Management', roles:['admin'] },
  { id:'admin-pending',path:'/admin/pending',icon:'⏳', label:'Pending Approvals', roles:['admin'], badge:'pending' },

  { section:'Police Stations', roles:['admin'] },
  { id:'stations',     path:'/stations',     icon:'🏛', label:'Manage Stations',   roles:['admin'] },
  { id:'officers',     path:'/officers',     icon:'👮', label:'Officers',          roles:['admin','sho'] },
  { id:'zones',        path:'/zones',        icon:'📍', label:'Zones & Districts', roles:['admin'] },

  { section:'Case Management', roles:['admin','sho','officer','magistrate'] },
  { id:'complaints',   path:'/complaints',   icon:'📥', label:'Complaints',        roles:['admin','sho','officer'] },
  { id:'fir',          path:'/fir',          icon:'📄', label:'FIR Registry',      roles:['admin','sho','officer'] },
  { id:'chargesheet',  path:'/chargesheet',  icon:'📋', label:'Charge Sheets',     roles:['admin','sho','officer'] },
  { id:'seizure',      path:'/seizure',      icon:'📦', label:'Property Seizure',  roles:['admin','sho','officer'] },
  { id:'court',        path:'/court',        icon:'⚖️', label:'Court Disposal',    roles:['admin','sho'] },
  { id:'criminals',    path:'/criminals',    icon:'🚨', label:'Criminal Records',  roles:['admin','sho','officer','magistrate'] },

  { section:'Traffic', roles:['admin','sho','officer','traffic_inspector'] },
  { id:'traffic',      path:'/traffic',      icon:'🚦', label:'Traffic Challans',  roles:['admin','sho','officer','traffic_inspector'] },

  { section:'Judicial', roles:['admin','magistrate'] },
  { id:'warrants',     path:'/warrants',     icon:'🔐', label:'Arrest Warrants',   roles:['admin','sho','officer','magistrate'] },

  { section:'Citizen Services', roles:['admin','sho','officer','citizen'] },
  { id:'licenses',     path:'/licenses',     icon:'📜', label:'Licenses',          roles:['admin','sho','officer','citizen'] },
  { id:'citizen-reg',  path:'/citizen-registry', icon:'👤', label:'Citizen Registry', roles:['admin','sho','officer'] },

  { section:'Intelligence', roles:['admin','sho'] },
  { id:'interstate',   path:'/interstate',   icon:'🔗', label:'Inter-State MQ',    roles:['admin','sho'] },
  { id:'reports',      path:'/reports',      icon:'📊', label:'Reports',           roles:['admin','sho','officer','traffic_inspector'] },

  { section:'Communication', roles:['admin','sho','officer','traffic_inspector'] },
  { id:'forum',        path:'/forum',        icon:'💬', label:'Forum & Polls',     roles:['admin','sho','officer','traffic_inspector'] },

  { section:'My Account' },
  { id:'profile',      path:'/profile',      icon:'👤', label:'My Profile' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const role   = user.role;
  const meta   = ROLE_META[role] || ROLE_META.citizen;
  const initials = (user.name||'U').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();

  const allowed = (item) => !item.roles || item.roles.includes(role);

  return (
    <div className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="shield-logo">🛡</div>
        <div>
          <div className="logo-brand">COPS</div>
          <div className="logo-tag">Central Operations Platform</div>
        </div>
      </div>

      {/* Nav items */}
      <div style={{ flex:1, padding:'.5rem 0' }}>
        {NAV.map((item, i) => {
          if (item.section !== undefined) {
            if (item.roles && !item.roles.includes(role)) return null;
            return (
              <div key={i} className="nav-section">
                <div className="nav-label">{item.section}</div>
              </div>
            );
          }
          if (!allowed(item)) return null;
          return (
            <div key={item.id} style={{ padding:'0 .5rem' }}>
              <NavLink
                to={item.path}
                className={({ isActive }) => `nav-link${isActive?' active':''}`}
              >
                <span className="icon">{item.icon}</span>
                <span style={{ flex:1 }}>{item.label}</span>
                {item.badge === 'pending' && role === 'admin' && (
                  <span className="nav-badge">!</span>
                )}
              </NavLink>
            </div>
          );
        })}
      </div>

      {/* Footer / user */}
      <div className="sidebar-foot">
        <div className="user-card">
          <div className="user-av" style={{ background:`${meta.color}18`, color:meta.color, border:`1px solid ${meta.color}30` }}>
            {initials}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div className="user-name">{user.name}</div>
            <div className="user-role" style={{ color:meta.color }}>{meta.label}</div>
          </div>
          <button className="logout-btn" onClick={() => { logout(); navigate('/login'); }} title="Logout">
            ↪
          </button>
        </div>
      </div>
    </div>
  );
}
