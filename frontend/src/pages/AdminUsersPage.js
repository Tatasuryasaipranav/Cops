// src/pages/AdminUsersPage.js
import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../utils/api';
import { PageHeader, StatusBadge, RoleBadge, Alert, Modal, EmptyState, LoadingCenter, fmtDateTime, useConfirm } from '../components/common';
import { RoleGuard } from '../components/layout/AppLayout';

const STATUS_FILTERS = [
  { value:'', label:'All Users' },
  { value:'PENDING',  label:'⏳ Pending' },
  { value:'APPROVED', label:'✅ Approved' },
  { value:'REJECTED', label:'❌ Rejected' },
];

const ROLE_FILTERS = [
  { value:'', label:'All Roles' },
  { value:'citizen',           label:'Citizen' },
  { value:'officer',           label:'Officer' },
  { value:'sho',               label:'SHO' },
  { value:'traffic_inspector', label:'Traffic Inspector' },
  { value:'magistrate',        label:'Magistrate' },
];

export default function AdminUsersPage() {
  return (
    <RoleGuard roles={['admin']}>
      <AdminUsersContent />
    </RoleGuard>
  );
}

function AdminUsersContent() {
  const [users,   setUsers]   = useState([]);
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert,   setAlert]   = useState(null);
  const [statusF, setStatusF] = useState('');
  const [roleF,   setRoleF]   = useState('');
  const [search,  setSearch]  = useState('');
  const [modal,   setModal]   = useState(null); // { type:'approve'|'reject', user }
  const [reason,  setReason]  = useState('');
  const [acting,  setActing]  = useState(false);
  const { confirm, ConfirmDialog } = useConfirm();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, statsRes] = await Promise.all([
        adminAPI.users({ status: statusF, role: roleF }),
        adminAPI.stats(),
      ]);
      setUsers(usersRes.data.data || []);
      setStats(statsRes.data.stats || {});
    } catch { setAlert({ type:'danger', msg:'Failed to load users' }); }
    finally { setLoading(false); }
  }, [statusF, roleF]);

  useEffect(() => { load(); }, [load]);

  const handleAction = async () => {
    if (!modal) return;
    setActing(true);
    try {
      if (modal.type === 'approve') {
        await adminAPI.approve(modal.user.id, reason);
        setAlert({ type:'success', msg:`✅ ${modal.user.name} approved successfully` });
      } else {
        await adminAPI.reject(modal.user.id, reason);
        setAlert({ type:'warning', msg:`User ${modal.user.name} rejected` });
      }
      setModal(null); setReason('');
      load();
    } catch (err) {
      setAlert({ type:'danger', msg: err.response?.data?.error||'Action failed' });
    } finally { setActing(false); }
  };

  const handleDelete = async (user) => {
    const ok = await confirm(`Deactivate "${user.name}"? This will set their status to REJECTED.`);
    if (!ok) return;
    try {
      await adminAPI.deleteUser(user.id);
      setAlert({ type:'warning', msg:'User deactivated' });
      load();
    } catch { setAlert({ type:'danger', msg:'Failed' }); }
  };

  const filtered = users.filter(u =>
    !search || u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <ConfirmDialog />

      <PageHeader
        title="User Management"
        subtitle="Approve, reject and manage all system users"
      />

      {/* Stats row */}
      {stats && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:'1rem', marginBottom:'1.25rem' }}>
          {[
            { label:'Total Users', value:stats.total,    color:'var(--accent)' },
            { label:'Pending',     value:stats.pending,  color:'var(--gold)' },
            { label:'Approved',    value:stats.approved, color:'var(--green)' },
            { label:'Rejected',    value:stats.rejected, color:'var(--red)' },
            { label:'Complaints',  value:stats.complaints, color:'var(--cyan)' },
          ].map(s => (
            <div key={s.label} style={{ background:'var(--panel)', border:'1px solid var(--border)', borderRadius:'10px', padding:'1rem', textAlign:'center' }}>
              <div style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:'1.8rem', fontWeight:700, color:s.color }}>{s.value ?? '—'}</div>
              <div style={{ fontSize:'.72rem', color:'var(--muted)', textTransform:'uppercase', letterSpacing:'.5px' }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {alert && <Alert type={alert.type} onClose={() => setAlert(null)}>{alert.msg}</Alert>}

      {/* Filters */}
      <div className="cops-card">
        <div className="cops-card-header">
          <span className="cops-card-title">All Users</span>
          <div className="gap-sm">
            <input
              className="form-input" placeholder="Search name or email…"
              value={search} onChange={e=>setSearch(e.target.value)}
              style={{ width:'200px', padding:'.3rem .7rem', fontSize:'.8rem' }}
            />
            <select className="form-input" value={statusF} onChange={e=>setStatusF(e.target.value)}
              style={{ width:'140px', padding:'.3rem .6rem', fontSize:'.8rem' }}>
              {STATUS_FILTERS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
            <select className="form-input" value={roleF} onChange={e=>setRoleF(e.target.value)}
              style={{ width:'160px', padding:'.3rem .6rem', fontSize:'.8rem' }}>
              {ROLE_FILTERS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
            <button className="btn btn-ghost btn-sm" onClick={load}>↺ Refresh</button>
          </div>
        </div>

        {loading ? <LoadingCenter /> : !filtered.length ? <EmptyState icon="👥" message="No users found." /> : (
          <div className="table-wrap">
            <table className="cops-table">
              <thead>
                <tr>
                  <th>#</th><th>Name</th><th>Email</th><th>Role</th>
                  <th>Status</th><th>Badge / Details</th><th>Joined</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id}>
                    <td className="monospace" style={{ fontSize:'.78rem' }}>#{u.id}</td>
                    <td style={{ fontWeight:600 }}>{u.name}</td>
                    <td style={{ fontSize:'.8rem', color:'var(--muted)' }}>{u.email}</td>
                    <td><RoleBadge role={u.role} /></td>
                    <td><StatusBadge status={u.status} /></td>
                    <td style={{ fontSize:'.78rem', color:'var(--muted)' }}>
                      {u.badge_id || u.court_name || u.station_name || '—'}
                    </td>
                    <td style={{ fontSize:'.78rem' }}>{fmtDateTime(u.created_at)}</td>
                    <td>
                      <div className="gap-sm">
                        {u.status === 'PENDING' && (
                          <>
                            <button className="btn btn-green btn-sm" onClick={() => { setModal({ type:'approve', user:u }); setReason(''); }}>✓ Approve</button>
                            <button className="btn btn-red btn-sm" onClick={() => { setModal({ type:'reject',  user:u }); setReason(''); }}>✕ Reject</button>
                          </>
                        )}
                        {u.status === 'APPROVED' && (
                          <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(u)}>🗑 Deactivate</button>
                        )}
                        {u.status === 'REJECTED' && (
                          <button className="btn btn-green btn-sm" onClick={() => { setModal({ type:'approve', user:u }); setReason(''); }}>↺ Re-approve</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Approve / Reject modal */}
      <Modal
        open={!!modal}
        title={modal?.type === 'approve' ? '✅ Approve User' : '❌ Reject User'}
        onClose={() => setModal(null)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            <button
              className={`btn ${modal?.type==='approve'?'btn-green':'btn-red'}`}
              onClick={handleAction} disabled={acting}
            >
              {acting ? <span className="spinner" /> : modal?.type==='approve' ? '✓ Confirm Approve' : '✕ Confirm Reject'}
            </button>
          </>
        }
      >
        <div style={{ padding:'0 0 1rem' }}>
          <div style={{ background:'rgba(255,255,255,.03)', borderRadius:'8px', padding:'1rem', marginBottom:'1rem' }}>
            <div style={{ fontWeight:600, color:'#e2e8f0', marginBottom:'.25rem' }}>{modal?.user?.name}</div>
            <div style={{ fontSize:'.82rem', color:'var(--muted)' }}>{modal?.user?.email}</div>
            <div style={{ marginTop:'.4rem' }}><RoleBadge role={modal?.user?.role} /></div>
          </div>
          {modal?.type === 'reject' && (
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Reason for rejection (optional)</label>
              <textarea className="form-input" rows={3} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Enter reason…" />
            </div>
          )}
          {modal?.type === 'approve' && (
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Notes (optional)</label>
              <textarea className="form-input" rows={2} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Approval notes…" />
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
