// src/pages/DashboardPage.js
import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../utils/api';
import { StatusBadge, LoadingCenter, fmtDateTime, fmtCurrency } from '../components/common';
import { useAuth } from '../context/AuthContext';

const ROLE_META = {
  admin:             { label:'Administrator',     color:'#f87171' },
  sho:               { label:'Station In-Charge', color:'#fbbf24' },
  officer:           { label:'Police Officer',    color:'#60a5fa' },
  traffic_inspector: { label:'Traffic Inspector', color:'#34d399' },
  magistrate:        { label:'Magistrate',        color:'#a78bfa' },
  citizen:           { label:'Citizen',           color:'#94a3b8' },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.stats()
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const meta = ROLE_META[user?.role] || ROLE_META.citizen;
  const s    = data?.stats || {};

  const STAT_CARDS = [
    { label:'Active Cases',       value:s.active_cases,     color:'#60a5fa', icon:'📁', cls:'sc-blue'   },
    { label:'FIRs Today',         value:s.firs_today,       color:'#fbbf24', icon:'📄', cls:'sc-gold'   },
    { label:'Unattended (48h+)',   value:s.unattended,       color:'#f87171', icon:'⚠️', cls:'sc-red'    },
    { label:'Closed This Month',   value:s.closed_month,    color:'#4ade80', icon:'✅', cls:'sc-green'  },
    { label:'Stations Online',     value:s.stations_online, color:'#22d3ee', icon:'🏛', cls:'sc-cyan'   },
    { label:'Officers on Duty',    value:s.officers_on_duty,color:'#a78bfa', icon:'👮', cls:'sc-purple' },
    { label:'Pending Licenses',    value:s.pending_licenses,color:'#fbbf24', icon:'📜', cls:'sc-gold'   },
    { label:'Pending Warrants',    value:s.pending_warrants,color:'#f87171', icon:'🔐', cls:'sc-red'    },
  ];

  const DEPT_COLORS = {
    law_order:'var(--accent)', traffic:'var(--gold)', women_protection:'#ec4899',
    cybercrime:'var(--cyan)', cbi:'var(--purple)', general:'#94a3b8',
  };

  return (
    <div>
      {/* Welcome bar */}
      <div style={{ background:'linear-gradient(135deg,rgba(37,99,235,.12),rgba(139,92,246,.08))', border:'1px solid rgba(37,99,235,.2)', borderRadius:'12px', padding:'1.25rem 1.5rem', marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:'1.25rem' }}>
        <div style={{ width:'48px', height:'48px', borderRadius:'50%', background:`${meta.color}18`, border:`2px solid ${meta.color}30`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem', flexShrink:0 }}>
          👋
        </div>
        <div>
          <div style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:'1.3rem', fontWeight:700, color:'#fff' }}>
            Welcome back, {user?.name?.split(' ')[0]}
          </div>
          <div style={{ fontSize:'.8rem', color:`${meta.color}`, fontWeight:600 }}>{meta.label}</div>
        </div>
        <div style={{ marginLeft:'auto', textAlign:'right' }}>
          <div style={{ fontSize:'.72rem', color:'var(--muted)' }}>Badge / ID</div>
          <div style={{ fontSize:'.85rem', color:'#e2e8f0', fontFamily:'monospace' }}>{user?.badge || '—'}</div>
        </div>
      </div>

      {loading ? <LoadingCenter /> : (
        <>
          {/* Stats grid */}
          <div className="stat-grid">
            {STAT_CARDS.map(c => (
              <div key={c.label} className={`stat-card ${c.cls}`}>
                <div className="stat-label">{c.label}</div>
                <div className="stat-value" style={{ color:c.color }}>
                  {c.value !== undefined ? Number(c.value).toLocaleString('en-IN') : '—'}
                </div>
                <div className="stat-icon">{c.icon}</div>
              </div>
            ))}
          </div>

          {/* Mid row */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'1rem', marginBottom:'1.25rem' }}>
            {/* Dept load */}
            <div className="cops-card">
              <div className="cops-card-header">
                <span className="cops-card-title">Department Caseload</span>
                <a href="/complaints" style={{ fontSize:'.75rem', color:'var(--accent)', textDecoration:'none' }}>View All</a>
              </div>
              <div className="cops-card-body">
                {(data?.dept_load || []).length === 0 ? (
                  <div style={{ color:'var(--muted)', fontSize:'.85rem' }}>No data yet.</div>
                ) : (() => {
                  const max = data.dept_load[0]?.total || 1;
                  return data.dept_load.map(d => (
                    <div key={d.dept_type} style={{ display:'flex', alignItems:'center', gap:'.75rem', marginBottom:'.75rem' }}>
                      <span style={{ width:'130px', fontSize:'.76rem', color:'#94a3b8', textTransform:'capitalize', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {d.dept_type.replace(/_/g,' ')}
                      </span>
                      <div style={{ flex:1, background:'rgba(255,255,255,.06)', borderRadius:'4px', height:'7px' }}>
                        <div style={{ width:`${Math.max(4,Math.round(d.total/max*100))}%`, background:DEPT_COLORS[d.dept_type]||'#94a3b8', height:'7px', borderRadius:'4px', transition:'width .6s' }} />
                      </div>
                      <span style={{ width:'28px', textAlign:'right', fontSize:'.75rem', color:'#fff' }}>{d.total}</span>
                    </div>
                  ));
                })()}
              </div>
            </div>

            {/* Recent FIRs */}
            <div className="cops-card">
              <div className="cops-card-header">
                <span className="cops-card-title">Recent FIRs</span>
                <a href="/fir" style={{ fontSize:'.75rem', color:'var(--accent)', textDecoration:'none' }}>View All</a>
              </div>
              <div className="cops-card-body" style={{ padding:'0 1.2rem' }}>
                {(data?.recent_firs || []).length === 0 ? (
                  <div style={{ padding:'1rem 0', color:'var(--muted)', fontSize:'.85rem' }}>No FIRs yet.</div>
                ) : data.recent_firs.map(f => (
                  <div key={f.fir_number} style={{ display:'flex', alignItems:'flex-start', gap:'.7rem', padding:'.65rem 0', borderBottom:'1px solid var(--border)' }}>
                    <div style={{ width:'8px', height:'8px', borderRadius:'50%', background:'var(--accent)', flexShrink:0, marginTop:'5px' }} />
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:'.7rem', color:'var(--muted)', fontFamily:'monospace' }}>{f.fir_number}</div>
                      <div style={{ fontSize:'.82rem', color:'#cbd5e1', fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {f.accused_name||'Unknown'} — {f.station||'—'}
                      </div>
                      <div style={{ fontSize:'.68rem', color:'var(--muted)' }}>{fmtDateTime(f.filed_date)}</div>
                    </div>
                    <StatusBadge status={f.status} />
                  </div>
                ))}
              </div>
            </div>

            {/* Crime breakdown */}
            <div className="cops-card">
              <div className="cops-card-header">
                <span className="cops-card-title">Crime This Month</span>
                <a href="/reports" style={{ fontSize:'.75rem', color:'var(--accent)', textDecoration:'none' }}>Full Report</a>
              </div>
              <div className="cops-card-body">
                {(data?.crime_breakdown || []).length === 0 ? (
                  <div style={{ color:'var(--muted)', fontSize:'.85rem' }}>No complaints this month.</div>
                ) : (() => {
                  const max2 = data.crime_breakdown[0]?.total || 1;
                  return data.crime_breakdown.map(c => (
                    <div key={c.crime_type} style={{ display:'flex', alignItems:'center', gap:'.75rem', marginBottom:'.75rem' }}>
                      <span style={{ width:'120px', fontSize:'.76rem', color:'#94a3b8', textTransform:'capitalize', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {(c.crime_type||'Other').replace(/_/g,' ')}
                      </span>
                      <div style={{ flex:1, background:'rgba(255,255,255,.06)', borderRadius:'4px', height:'7px' }}>
                        <div style={{ width:`${Math.max(4,Math.round(c.total/max2*100))}%`, background:'var(--red)', height:'7px', borderRadius:'4px' }} />
                      </div>
                      <span style={{ width:'28px', textAlign:'right', fontSize:'.75rem', color:'#fff' }}>{c.total}</span>
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="cops-card">
            <div className="cops-card-header"><span className="cops-card-title">Quick Actions</span></div>
            <div className="cops-card-body">
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:'1rem' }}>
                {[
                  { href:'/complaints', icon:'📥', label:'File Complaint',  color:'var(--accent)'  },
                  { href:'/fir',        icon:'📄', label:'Register FIR',    color:'var(--gold)'    },
                  { href:'/traffic',    icon:'🚦', label:'Issue Challan',   color:'var(--green)'   },
                  { href:'/warrants',   icon:'🔐', label:'Arrest Warrants', color:'var(--red)'     },
                  { href:'/licenses',   icon:'📜', label:'Licenses',        color:'var(--cyan)'    },
                  { href:'/reports',    icon:'📊', label:'Reports',         color:'var(--purple)'  },
                ].map(q => (
                  <a key={q.href} href={q.href} style={{ background:`${q.color}10`, border:`1px solid ${q.color}25`, borderRadius:'10px', padding:'1rem', display:'flex', flexDirection:'column', alignItems:'center', gap:'.5rem', textDecoration:'none', transition:'all .2s', textAlign:'center' }}
                    onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'}
                    onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}
                  >
                    <span style={{ fontSize:'1.5rem' }}>{q.icon}</span>
                    <span style={{ fontSize:'.78rem', color:q.color, fontWeight:600 }}>{q.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
