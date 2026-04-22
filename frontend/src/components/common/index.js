// src/components/common/index.js — All shared components

import React, { useState } from 'react';

// ── Spinner ───────────────────────────────────────────
export function Spinner({ lg }) {
  return <div className={`spinner${lg?' spinner-lg':''}`} />;
}

// ── Loading center ────────────────────────────────────
export function LoadingCenter({ text='Loading…' }) {
  return (
    <div className="loading-center">
      <Spinner lg />
      <span>{text}</span>
    </div>
  );
}

// ── Alert ─────────────────────────────────────────────
export function Alert({ type='info', children, onClose }) {
  if (!children) return null;
  const icons = { danger:'⚠', success:'✅', warning:'⚠️', info:'ℹ️' };
  return (
    <div className={`alert alert-${type}`} style={{ marginBottom:'1rem' }}>
      <span>{icons[type]}</span>
      <span style={{ flex:1 }}>{children}</span>
      {onClose && (
        <button onClick={onClose} style={{ background:'none',border:'none',color:'inherit',cursor:'pointer',fontSize:'1rem',padding:0 }}>×</button>
      )}
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────
const BADGE_MAP = {
  open:'badge-open', investigating:'badge-active', charge_sheet_filed:'badge-info',
  court_hearing:'badge-pending', closed:'badge-closed',
  pending:'badge-open', fir_filed:'badge-active', assigned:'badge-info',
  rejected:'badge-red', approved:'badge-closed', active:'badge-closed',
  at_large:'badge-open', arrested:'badge-closed', deceased:'badge-info',
  unpaid:'badge-open', paid:'badge-closed', contested:'badge-active', waived:'badge-info',
  issued:'badge-active', denied:'badge-open',
  convicted:'badge-closed', acquitted:'badge-info', bail_granted:'badge-active',
  transferred:'badge-pending', queued:'badge-active', delivered:'badge-closed',
  PENDING:'badge-gold', APPROVED:'badge-green', REJECTED:'badge-red',
};

export function StatusBadge({ status }) {
  const cls = BADGE_MAP[status] || 'badge-info';
  const label = String(status||'—').replace(/_/g,' ').toUpperCase();
  return <span className={`badge ${cls}`}>{label}</span>;
}

// ── Role Badge ────────────────────────────────────────
const ROLE_LABELS = {
  admin:'Administrator', sho:'Station In-Charge', officer:'Police Officer',
  traffic_inspector:'Traffic Inspector', magistrate:'Magistrate', citizen:'Citizen',
};
const ROLE_COLORS = {
  admin:'#f87171', sho:'#fbbf24', officer:'#60a5fa',
  traffic_inspector:'#34d399', magistrate:'#a78bfa', citizen:'#94a3b8',
};
export function RoleBadge({ role }) {
  const color = ROLE_COLORS[role]||'#94a3b8';
  return (
    <span className="badge" style={{ background:`${color}18`, color, border:`1px solid ${color}30` }}>
      {ROLE_LABELS[role]||role}
    </span>
  );
}

// ── Modal ─────────────────────────────────────────────
export function Modal({ open, title, onClose, children, footer, wide }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={e => e.target===e.currentTarget && onClose?.()}>
      <div className="modal-box" style={wide?{maxWidth:'700px'}:{}}>
        <div className="modal-header">
          <span>{title}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {children}
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

// ── Form Input ────────────────────────────────────────
export function FormInput({ label, required, icon, error, ...props }) {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}{required && <span className="form-required"> *</span>}
        </label>
      )}
      {icon ? (
        <div className="form-input-icon">
          <span className="input-icon">{icon}</span>
          <input className={`form-input${error?' border-red-500':''}`} {...props} />
        </div>
      ) : (
        <input className="form-input" {...props} />
      )}
      {error && <div style={{ color:'#f87171', fontSize:'.75rem', marginTop:'.25rem' }}>{error}</div>}
    </div>
  );
}

// ── Form Select ───────────────────────────────────────
export function FormSelect({ label, required, options=[], placeholder, ...props }) {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}{required && <span className="form-required"> *</span>}
        </label>
      )}
      <select className="form-input" {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

// ── FormTextarea ──────────────────────────────────────
export function FormTextarea({ label, required, rows=3, ...props }) {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}{required && <span className="form-required"> *</span>}
        </label>
      )}
      <textarea className="form-input" rows={rows} {...props} />
    </div>
  );
}

// ── Page header ───────────────────────────────────────
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="page-header">
      <div className="page-title-block">
        <div className="title">{title}</div>
        {subtitle && <div className="sub">{subtitle}</div>}
      </div>
      {actions && <div className="gap-sm">{actions}</div>}
    </div>
  );
}

// ── Empty state ───────────────────────────────────────
export function EmptyState({ icon='📭', message='No data found.' }) {
  return (
    <div style={{ textAlign:'center', padding:'3rem', color:'var(--muted)' }}>
      <div style={{ fontSize:'2rem', marginBottom:'.5rem' }}>{icon}</div>
      <div style={{ fontSize:'.85rem' }}>{message}</div>
    </div>
  );
}

// ── Confirm dialog hook ───────────────────────────────
export function useConfirm() {
  const [state, setState] = useState(null);
  const confirm = (msg) => new Promise(resolve => setState({ msg, resolve }));
  const ConfirmDialog = () => state ? (
    <div className="modal-backdrop">
      <div className="modal-box" style={{ maxWidth:'380px', textAlign:'center' }}>
        <div style={{ fontSize:'2rem', marginBottom:'.75rem' }}>⚠️</div>
        <div style={{ color:'var(--text)', marginBottom:'1.25rem', fontSize:'.9rem' }}>{state.msg}</div>
        <div style={{ display:'flex', gap:'.5rem', justifyContent:'center' }}>
          <button className="btn btn-ghost btn-sm" onClick={()=>{state.resolve(false);setState(null);}}>Cancel</button>
          <button className="btn btn-red btn-sm" onClick={()=>{state.resolve(true);setState(null);}}>Confirm</button>
        </div>
      </div>
    </div>
  ) : null;
  return { confirm, ConfirmDialog };
}

// ── Date formatters ───────────────────────────────────
export function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
}
export function fmtDateTime(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
}
export function fmtCurrency(n) {
  return '₹' + Number(n||0).toLocaleString('en-IN');
}
