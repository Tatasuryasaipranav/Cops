// src/pages/LoginPage.js
import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/common';

const SLIDES = [
  { icon:'🏛️', title:'Smart Police Station Management', desc:'Create and manage virtual police stations across districts and zones with full department control and resource allocation.' },
  { icon:'📋', title:'Digital FIR & Case Workflow', desc:'End-to-end complaint management from FIR registration to charge sheets, court disposal and property seizure records.' },
  { icon:'🚦', title:'Traffic & Field Officer Portal', desc:'Traffic inspectors can file challans from mobile in real time, syncing instantly with the central database.' },
  { icon:'🔗', title:'Inter-State Intelligence Sharing', desc:'Seamless cross-state case sharing using IBM MQ messaging infrastructure, even across different platforms.' },
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate        = useNavigate();
  const [tab,     setTab]     = useState('login');
  const [slide,   setSlide]   = useState(0);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [errType, setErrType] = useState('danger');
  const [form,    setForm]    = useState({ email:'', password:'' });

  // Auto-advance carousel
  React.useEffect(() => {
    const t = setInterval(() => setSlide(s => (s+1) % SLIDES.length), 4500);
    return () => clearInterval(t);
  }, []);

  if (user) return <Navigate to={user.role==='citizen'?'/citizen':'/dashboard'} replace />;

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Email and password are required'); return; }
    setLoading(true);
    try {
      const u = await login(form.email, form.password);
      navigate(u.role === 'citizen' ? '/citizen' : '/dashboard');
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed';
      const code= err.response?.data?.status_code;
      if (code === 'PENDING') {
        setErrType('warning');
        setError('⏳ Your account is pending admin approval. You will be notified once approved.');
      } else if (code === 'REJECTED') {
        setErrType('danger');
        setError('❌ Your account was rejected. Please contact the administrator.');
      } else {
        setErrType('danger');
        setError(msg);
      }
    } finally { setLoading(false); }
  };

  const s = SLIDES[slide];

  return (
    <div className="auth-wrapper">
      {/* LEFT carousel */}
      <div className="auth-left">
        <div className="auth-scan" />
        {/* Logo */}
        <div style={{ position:'absolute', top:'2rem', left:'2rem', display:'flex', alignItems:'center', gap:'.75rem', zIndex:5 }}>
          <div className="shield-logo" style={{ width:'44px', height:'44px', fontSize:'1.2rem' }}>🛡</div>
          <div>
            <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:'1rem', fontWeight:900, color:'#fff', letterSpacing:'3px' }}>COPS</div>
            <div style={{ fontSize:'.6rem', color:'var(--muted)', letterSpacing:'1px' }}>Central Operations Platform</div>
          </div>
        </div>
        {/* Slide content */}
        <div style={{ position:'relative', zIndex:2, textAlign:'center', maxWidth:'440px' }}>
          <div style={{ width:'90px', height:'90px', borderRadius:'50%', background:'rgba(37,99,235,.18)', border:'2px solid rgba(37,99,235,.4)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2.4rem', margin:'0 auto 1.75rem', boxShadow:'0 0 40px rgba(37,99,235,.3)' }}>
            {s.icon}
          </div>
          <div style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:'2.3rem', fontWeight:700, color:'#fff', lineHeight:1.1, marginBottom:'1rem' }}>{s.title}</div>
          <p style={{ color:'var(--muted)', fontSize:'.95rem', lineHeight:1.7 }}>{s.desc}</p>
        </div>
        {/* Dots */}
        <div style={{ position:'absolute', bottom:'2rem', left:'50%', transform:'translateX(-50%)', display:'flex', gap:'.5rem', zIndex:4 }}>
          {SLIDES.map((_,i) => (
            <button key={i} onClick={() => setSlide(i)} style={{ width:i===slide?'26px':'8px', height:'8px', borderRadius:'4px', background:i===slide?'var(--accent)':'rgba(255,255,255,.2)', border:'none', padding:0, cursor:'pointer', transition:'all .3s' }} />
          ))}
        </div>
      </div>

      {/* RIGHT auth panel */}
      <div className="auth-right">
        {/* Tabs */}
        <div className="auth-tabs">
          <button className={`auth-tab${tab==='login'?' active':''}`} onClick={() => { setTab('login'); setError(''); }}>Sign In</button>
          <button className={`auth-tab${tab==='register'?' active':''}`} onClick={() => { setTab('register'); setError(''); }}>Sign Up</button>
        </div>

        {tab === 'login' ? (
          <LoginForm
            form={form} set={set} loading={loading} error={error} errType={errType}
            onSubmit={handleLogin}
          />
        ) : (
          <RegisterForm onSuccess={() => { setTab('login'); setError(''); }} />
        )}
      </div>
    </div>
  );
}

// ── Login Form ────────────────────────────────────────
function LoginForm({ form, set, loading, error, errType, onSubmit }) {
  return (
    <div>
      <div style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:'1.9rem', fontWeight:700, color:'#fff', marginBottom:'.3rem' }}>Welcome Back</div>
      <p style={{ fontSize:'.85rem', color:'var(--muted)', marginBottom:'1.5rem' }}>Sign in to your COPS account</p>

      {/* Demo hint */}
      <div style={{ background:'rgba(37,99,235,.08)', border:'1px solid rgba(37,99,235,.2)', borderRadius:'8px', padding:'.6rem .9rem', fontSize:'.76rem', color:'#93c5fd', marginBottom:'1rem' }}>
        <strong style={{ color:'#fff' }}>Demo:</strong> admin@cops.gov.in / Admin@1234
      </div>

      {error && <Alert type={errType}>{error}</Alert>}

      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label className="form-label">Email Address <span className="form-required">*</span></label>
          <div className="form-input-icon">
            <span className="input-icon">✉</span>
            <input className="form-input" type="email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="officer@cops.gov.in" autoComplete="email" required />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Password <span className="form-required">*</span></label>
          <div className="form-input-icon">
            <span className="input-icon">🔒</span>
            <input className="form-input" type="password" value={form.password} onChange={e=>set('password',e.target.value)} placeholder="Your password" autoComplete="current-password" required />
          </div>
        </div>

        <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ marginTop:'.5rem' }}>
          {loading ? <><span className="spinner" /> Signing in…</> : '↪ SIGN IN'}
        </button>
      </form>

      <div style={{ display:'flex', alignItems:'center', gap:'.5rem', fontSize:'.75rem', color:'#22c55e', marginTop:'1.5rem', justifyContent:'center' }}>
        🔒 256-bit SSL · Government Secured Platform
      </div>
    </div>
  );
}

// ── Register Form ─────────────────────────────────────
const ROLES = [
  { value:'citizen',           label:'👤 Citizen' },
  { value:'officer',           label:'👮 Police Officer' },
  { value:'sho',               label:'🏠 Station In-Charge (SHO)' },
  { value:'traffic_inspector', label:'🚦 Traffic Inspector' },
  { value:'magistrate',        label:'⚖️ Magistrate' },
];

const STATES = [
  { value:1, label:'Telangana' }, { value:2, label:'Andhra Pradesh' },
  { value:3, label:'Karnataka' }, { value:4, label:'Maharashtra' },
  { value:5, label:'Delhi' },     { value:6, label:'Tamil Nadu' },
  { value:7, label:'Uttar Pradesh' },
];

function RegisterForm({ onSuccess }) {
  const [form,    setForm]    = useState({ name:'', email:'', password:'', confirm:'', role:'citizen', aadhaar:'', phone:'', state_id:'', badge_id:'', officer_rank:'', court_name:'' });
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k,v) => setForm(f => ({ ...f, [k]:v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.name||!form.email||!form.password) { setError('Name, email and password are required'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.role==='citizen' && form.aadhaar && !/^\d{12}$/.test(form.aadhaar)) { setError('Aadhaar must be exactly 12 digits'); return; }
    setLoading(true);
    try {
      const { authAPI } = await import('../utils/api');
      const res = await authAPI.register(form);
      const { message, status } = res.data;
      if (status === 'APPROVED') {
        setSuccess(`✅ ${message}`);
        setTimeout(onSuccess, 2000);
      } else {
        setSuccess(`✅ ${message}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  const isCitizen  = form.role === 'citizen';
  const isOfficer  = ['officer','sho','traffic_inspector'].includes(form.role);
  const isMagistrate = form.role === 'magistrate';

  return (
    <div>
      <div style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:'1.9rem', fontWeight:700, color:'#fff', marginBottom:'.3rem' }}>Create Account</div>
      <p style={{ fontSize:'.85rem', color:'var(--muted)', marginBottom:'1.25rem' }}>
        {isCitizen ? 'Register as citizen — verified within 24 hours' : 'Officer accounts require admin approval'}
      </p>

      {error   && <Alert type="danger">{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <form onSubmit={handleSubmit}>
        {/* Role selector */}
        <div className="form-group">
          <label className="form-label">Register As <span className="form-required">*</span></label>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'.4rem', marginBottom:'.5rem' }}>
            {ROLES.map(r => (
              <button key={r.value} type="button"
                onClick={() => set('role', r.value)}
                style={{ padding:'.45rem .5rem', background: form.role===r.value?'rgba(37,99,235,.18)':'rgba(255,255,255,.04)', border:`1px solid ${form.role===r.value?'var(--accent)':'var(--border)'}`, borderRadius:'8px', color: form.role===r.value?'#fff':'var(--muted)', fontSize:'.74rem', cursor:'pointer', transition:'all .2s' }}>
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'.5rem' }}>
          <div className="form-group">
            <label className="form-label">Full Name <span className="form-required">*</span></label>
            <input className="form-input" value={form.name} onChange={e=>set('name',e.target.value)} placeholder="Full name" />
          </div>
          <div className="form-group">
            <label className="form-label">Email <span className="form-required">*</span></label>
            <input className="form-input" type="email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="email@example.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Password <span className="form-required">*</span></label>
            <input className="form-input" type="password" value={form.password} onChange={e=>set('password',e.target.value)} placeholder="Min 8 chars" />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm Password <span className="form-required">*</span></label>
            <input className="form-input" type="password" value={form.confirm} onChange={e=>set('confirm',e.target.value)} placeholder="Re-enter" />
          </div>
        </div>

        {/* Citizen-specific */}
        {isCitizen && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'.5rem' }}>
            <div className="form-group">
              <label className="form-label">Aadhaar Number</label>
              <input className="form-input" value={form.aadhaar} onChange={e=>set('aadhaar',e.target.value)} placeholder="12-digit Aadhaar" maxLength={12} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="10-digit mobile" maxLength={10} />
            </div>
            <div className="form-group" style={{ gridColumn:'1/-1' }}>
              <label className="form-label">State</label>
              <select className="form-input" value={form.state_id} onChange={e=>set('state_id',e.target.value)}>
                <option value="">— Select State —</option>
                {STATES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>
        )}

        {/* Officer-specific */}
        {isOfficer && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'.5rem' }}>
            <div className="form-group">
              <label className="form-label">Badge ID <span className="form-required">*</span></label>
              <input className="form-input" value={form.badge_id} onChange={e=>set('badge_id',e.target.value)} placeholder="e.g. OFF-001" />
            </div>
            <div className="form-group">
              <label className="form-label">Officer Rank</label>
              <input className="form-input" value={form.officer_rank} onChange={e=>set('officer_rank',e.target.value)} placeholder="e.g. Sub Inspector" />
            </div>
          </div>
        )}

        {/* Magistrate-specific */}
        {isMagistrate && (
          <div className="form-group">
            <label className="form-label">Court Name</label>
            <input className="form-input" value={form.court_name} onChange={e=>set('court_name',e.target.value)} placeholder="e.g. City Civil Court" />
          </div>
        )}

        <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ marginTop:'.5rem' }}>
          {loading ? <><span className="spinner" /> Creating…</> : '+ CREATE ACCOUNT'}
        </button>
      </form>

      <div style={{ display:'flex', alignItems:'center', gap:'.5rem', fontSize:'.75rem', color:'#22c55e', marginTop:'1.25rem', justifyContent:'center' }}>
        ✅ Identity verified by MHA · CERT-In Compliant
      </div>
    </div>
  );
}
