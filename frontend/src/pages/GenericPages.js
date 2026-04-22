// src/pages/GenericPages.js — All standard CRUD pages using a shared pattern

import React, { useState, useEffect, useCallback } from 'react';
import {
  firAPI, complaintAPI, trafficAPI, warrantAPI, criminalAPI,
  licenseAPI, csAPI, seizureAPI, courtAPI, forumAPI, pollAPI, mqAPI,
  stationAPI, officerAPI, zoneAPI, reportAPI, citizenAPI, downloadBlob,
} from '../utils/api';
import {
  PageHeader, StatusBadge, RoleBadge, Alert, Modal, EmptyState,
  LoadingCenter, FormInput, FormSelect, FormTextarea, fmtDate,
  fmtDateTime, fmtCurrency,
} from '../components/common';
import { useAuth } from '../context/AuthContext';
import { RoleGuard } from '../components/layout/AppLayout';

// ── Shared table page shell ───────────────────────────
function DataPage({ title, subtitle, columns, fetchData, renderActions, renderModal, addButton, searchField }) {
  const [rows,    setRows]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert,   setAlert]   = useState(null);
  const [search,  setSearch]  = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await fetchData(); setRows(res); }
    catch { setAlert({ type:'danger', msg:'Failed to load data' }); }
    finally { setLoading(false); }
  }, [fetchData]);

  useEffect(() => { load(); }, [load]);

  const filtered = searchField
    ? rows.filter(r => !search || String(r[searchField]||'').toLowerCase().includes(search.toLowerCase()))
    : rows;

  return (
    <div>
      <PageHeader title={title} subtitle={subtitle}
        actions={<>
          {searchField && (
            <input className="form-input" placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)}
              style={{ width:'200px', padding:'.32rem .7rem', fontSize:'.8rem' }} />
          )}
          <button className="btn btn-ghost btn-sm" onClick={load}>↺ Refresh</button>
          {addButton}
        </>}
      />
      {alert && <Alert type={alert.type} onClose={()=>setAlert(null)}>{alert.msg}</Alert>}
      <div className="cops-card">
        {loading ? <LoadingCenter /> : !filtered.length ? <EmptyState /> : (
          <div className="table-wrap">
            <table className="cops-table">
              <thead><tr>{columns.map(c=><th key={c.key}>{c.label}</th>)}<th>Actions</th></tr></thead>
              <tbody>
                {filtered.map((row,i) => (
                  <tr key={row.id||row.fir_id||row.challan_id||row.criminal_id||i}>
                    {columns.map(c=>(
                      <td key={c.key}>{c.render ? c.render(row) : (row[c.key]??'—')}</td>
                    ))}
                    <td>{renderActions?.(row, load, setAlert)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {renderModal?.(load, setAlert)}
    </div>
  );
}

// ── FIR Page ──────────────────────────────────────────
export function FIRPage() {
  const { can } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ complaint_id:'', sections:'', accused_name:'', accused_address:'', witnesses:'', description:'' });
  const [saving, setSaving] = useState(false);
  const [alert2, setAlert2] = useState(null);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const exportPDF = async (fir_id, fir_number) => {
    try { const res = await firAPI.exportPDF(fir_id); downloadBlob(res.data, `FIR-${fir_number}.pdf`); }
    catch { alert('PDF export failed'); }
  };

  const cols = [
    { key:'fir_number',  label:'FIR No.', render: r => <span className="monospace" style={{fontSize:'.78rem'}}>{r.fir_number}</span> },
    { key:'accused_name',label:'Accused' },
    { key:'sections',    label:'Sections', render: r => <span style={{fontSize:'.78rem'}}>{r.sections||'—'}</span> },
    { key:'station_name',label:'Station' },
    { key:'officer_name',label:'Officer' },
    { key:'filed_date',  label:'Filed', render: r => fmtDate(r.filed_date) },
    { key:'status',      label:'Status', render: r => <StatusBadge status={r.status} /> },
  ];

  return (
    <DataPage
      title="FIR Registry" subtitle="First Information Reports — case lifecycle tracking"
      columns={cols} searchField="accused_name"
      fetchData={() => firAPI.list().then(r => r.data.data || [])}
      addButton={can('create') && <button className="btn btn-primary btn-sm" onClick={()=>setOpen(true)}>+ Register FIR</button>}
      renderActions={(row, reload, setAlert) => (
        <div className="gap-sm">
          <button className="btn btn-ghost btn-sm" onClick={() => exportPDF(row.fir_id, row.fir_number)}>📄 PDF</button>
          {can('edit') && (
            <select className="form-input" style={{width:'130px',padding:'.2rem .4rem',fontSize:'.75rem'}}
              defaultValue={row.status}
              onChange={async e => {
                try { await firAPI.update({fir_id:row.fir_id, status:e.target.value}); reload(); setAlert({type:'success',msg:'Status updated'}); }
                catch { setAlert({type:'danger',msg:'Update failed'}); }
              }}>
              {['open','investigating','charge_sheet_filed','court_hearing','closed'].map(s=>
                <option key={s} value={s}>{s.replace(/_/g,' ')}</option>
              )}
            </select>
          )}
        </div>
      )}
      renderModal={(reload, setAlert) => (
        <Modal open={open} title="Register FIR" onClose={()=>setOpen(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving} onClick={async()=>{
              setSaving(true);
              try { await firAPI.create(form); setOpen(false); reload(); setAlert({type:'success',msg:'FIR registered'}); }
              catch(e){ setAlert2(e.response?.data?.error||'Failed'); } finally{setSaving(false);}
            }}>{saving?<span className="spinner"/>:'Register FIR'}</button>
          </>}>
          {alert2 && <Alert type="danger">{alert2}</Alert>}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.6rem'}}>
            <FormInput label="Complaint ID" required value={form.complaint_id} onChange={e=>set('complaint_id',e.target.value)} placeholder="Complaint reference ID" />
            <FormInput label="IPC Sections" required value={form.sections} onChange={e=>set('sections',e.target.value)} placeholder="302 IPC, 420 IPC…" />
            <FormInput label="Accused Name" required value={form.accused_name} onChange={e=>set('accused_name',e.target.value)} placeholder="Full name" />
            <FormInput label="Accused Address" value={form.accused_address} onChange={e=>set('accused_address',e.target.value)} placeholder="Address" />
          </div>
          <FormInput label="Witnesses" value={form.witnesses} onChange={e=>set('witnesses',e.target.value)} placeholder="Witness names" />
          <FormTextarea label="Description" required rows={4} value={form.description} onChange={e=>set('description',e.target.value)} placeholder="Detailed incident description…" />
        </Modal>
      )}
    />
  );
}

// ── Complaints Page ───────────────────────────────────
export function ComplaintsPage() {
  const { can } = useAuth();
  const [open,  setOpen]  = useState(false);
  const [form,  setForm]  = useState({ description:'', location:'', crime_type:'', ps_id:'1' });
  const [saving,setSaving]= useState(false);
  const [alert2,setAlert2]= useState(null);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const CRIME_TYPES = ['theft','robbery','assault','murder','cybercrime','fraud','harassment','domestic_violence','road_accident','other'];
  const cols = [
    { key:'complaint_id', label:'#', render: r => <span className="monospace" style={{fontSize:'.78rem'}}>#{r.complaint_id}</span> },
    { key:'crime_type', label:'Crime', render: r => <span style={{textTransform:'capitalize'}}>{(r.crime_type||'—').replace(/_/g,' ')}</span> },
    { key:'location', label:'Location' },
    { key:'complainant_name', label:'Complainant' },
    { key:'station_name', label:'Station' },
    { key:'filed_date', label:'Filed', render: r => fmtDate(r.filed_date) },
    { key:'status', label:'Status', render: r => <StatusBadge status={r.status} /> },
  ];

  return (
    <DataPage
      title="Complaints" subtitle="Manage incoming complaints — citizens and officers"
      columns={cols} searchField="location"
      fetchData={() => complaintAPI.list().then(r => r.data.data || [])}
      addButton={<button className="btn btn-primary btn-sm" onClick={()=>setOpen(true)}>+ File Complaint</button>}
      renderActions={() => null}
      renderModal={(reload, setAlert) => (
        <Modal open={open} title="File Complaint" onClose={()=>setOpen(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving} onClick={async()=>{
              setSaving(true);
              try { await complaintAPI.create(form); setOpen(false); reload(); setAlert({type:'success',msg:'Complaint filed'}); }
              catch(e){ setAlert2(e.response?.data?.error||'Failed'); } finally{setSaving(false);}
            }}>{saving?<span className="spinner"/>:'Submit Complaint'}</button>
          </>}>
          {alert2 && <Alert type="danger">{alert2}</Alert>}
          <FormSelect label="Crime Type" required value={form.crime_type} onChange={e=>set('crime_type',e.target.value)}
            placeholder="— Select crime type —"
            options={CRIME_TYPES.map(c=>({value:c,label:c.replace(/_/g,' ').replace(/\b\w/g,l=>l.toUpperCase())}))} />
          <FormInput label="Location" required value={form.location} onChange={e=>set('location',e.target.value)} placeholder="Incident location" />
          <FormTextarea label="Description" required rows={4} value={form.description} onChange={e=>set('description',e.target.value)} placeholder="Detailed description of the incident…" />
        </Modal>
      )}
    />
  );
}

// ── Traffic Page ──────────────────────────────────────
export function TrafficPage() {
  const { can } = useAuth();
  const [open,  setOpen]  = useState(false);
  const [form,  setForm]  = useState({ vehicle_reg:'', driver_name:'', dl_number:'', violation_type:'', fine_amount:'', location:'', ps_id:'1' });
  const [saving,setSaving]= useState(false);
  const [alert2,setAlert2]= useState(null);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const VIOLATIONS = ['over_speeding','signal_jumping','no_helmet','drunk_driving','no_seatbelt','triple_riding','wrong_side','mobile_usage','no_parking','overloading'];
  const cols = [
    { key:'challan_number', label:'Challan No.', render:r=><span className="monospace" style={{fontSize:'.78rem'}}>{r.challan_number}</span> },
    { key:'vehicle_reg',    label:'Vehicle' },
    { key:'driver_name',    label:'Driver' },
    { key:'violation_type', label:'Violation', render:r=><span style={{textTransform:'capitalize'}}>{(r.violation_type||'—').replace(/_/g,' ')}</span> },
    { key:'fine_amount',    label:'Fine', render:r=><span style={{color:'var(--gold)',fontWeight:600}}>{fmtCurrency(r.fine_amount)}</span> },
    { key:'location',       label:'Location' },
    { key:'inspector_name', label:'Inspector' },
    { key:'issued_at',      label:'Date', render:r=>fmtDate(r.issued_at) },
    { key:'status',         label:'Status', render:r=><StatusBadge status={r.status}/> },
  ];

  return (
    <DataPage
      title="Traffic Challans" subtitle="Issue and manage traffic violation challans — mobile/PDA enabled"
      columns={cols} searchField="vehicle_reg"
      fetchData={() => trafficAPI.list().then(r => r.data.data || [])}
      addButton={<button className="btn btn-primary btn-sm" onClick={()=>setOpen(true)}>🚦 Issue Challan</button>}
      renderActions={(row) => (
        <button className="btn btn-ghost btn-sm" onClick={async()=>{
          try { const res = await trafficAPI.exportPDF(row.challan_id); downloadBlob(res.data,`Challan-${row.challan_number}.pdf`); }
          catch { alert('PDF failed'); }
        }}>📄 PDF</button>
      )}
      renderModal={(reload, setAlert) => (
        <Modal open={open} title="🚦 Issue Traffic Challan" onClose={()=>setOpen(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving} onClick={async()=>{
              setSaving(true);
              try { await trafficAPI.create(form); setOpen(false); reload(); setAlert({type:'success',msg:'Challan issued'}); }
              catch(e){ setAlert2(e.response?.data?.error||'Failed'); } finally{setSaving(false);}
            }}>{saving?<span className="spinner"/>:'Issue Challan'}</button>
          </>}>
          {alert2 && <Alert type="danger">{alert2}</Alert>}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.6rem'}}>
            <FormInput label="Vehicle Reg No." required value={form.vehicle_reg} onChange={e=>set('vehicle_reg',e.target.value)} placeholder="TS09EA1234" />
            <FormInput label="Driver Name" value={form.driver_name} onChange={e=>set('driver_name',e.target.value)} placeholder="Driver name" />
            <FormInput label="DL Number" value={form.dl_number} onChange={e=>set('dl_number',e.target.value)} placeholder="License number" />
            <FormInput label="Fine Amount (₹)" required type="number" value={form.fine_amount} onChange={e=>set('fine_amount',e.target.value)} placeholder="500" />
          </div>
          <FormSelect label="Violation Type" required value={form.violation_type} onChange={e=>set('violation_type',e.target.value)}
            placeholder="— Select violation —"
            options={VIOLATIONS.map(v=>({value:v,label:v.replace(/_/g,' ').replace(/\b\w/g,l=>l.toUpperCase())}))} />
          <FormInput label="Location" required value={form.location} onChange={e=>set('location',e.target.value)} placeholder="Location of violation" />
        </Modal>
      )}
    />
  );
}

// ── Warrants Page ─────────────────────────────────────
export function WarrantsPage() {
  const { isRole } = useAuth();
  const [open,   setOpen]   = useState(false);
  const [form,   setForm]   = useState({ fir_id:'', accused_name:'' });
  const [saving, setSaving] = useState(false);
  const [alert2, setAlert2] = useState(null);

  const cols = [
    { key:'warrant_id',    label:'#', render:r=><span className="monospace" style={{fontSize:'.78rem'}}>#{r.warrant_id}</span> },
    { key:'fir_number',    label:'FIR No.' },
    { key:'accused_name',  label:'Accused' },
    { key:'status',        label:'Status', render:r=><StatusBadge status={r.status}/> },
    { key:'magistrate_name',label:'Magistrate' },
    { key:'magistrate_remarks',label:'Remarks', render:r=><span style={{fontSize:'.78rem',color:'var(--muted)'}}>{r.magistrate_remarks||'—'}</span> },
    { key:'requested_at',  label:'Requested', render:r=>fmtDate(r.requested_at) },
    { key:'reviewed_at',   label:'Reviewed',  render:r=>fmtDate(r.reviewed_at) },
  ];

  return (
    <DataPage
      title="Arrest Warrants" subtitle="Request and manage arrest warrants — magistrate approval required"
      columns={cols}
      fetchData={() => warrantAPI.list().then(r => r.data.data || [])}
      addButton={isRole('admin','sho','officer') && <button className="btn btn-primary btn-sm" onClick={()=>setOpen(true)}>🔐 Request Warrant</button>}
      renderActions={(row, reload, setAlert) => (
        isRole('magistrate','admin') && row.status === 'pending' ? (
          <div className="gap-sm">
            <button className="btn btn-green btn-sm" onClick={async()=>{
              try { await warrantAPI.action({warrant_id:row.warrant_id,action:'approve',remarks:'Approved'}); reload(); setAlert({type:'success',msg:'Warrant issued'}); }
              catch { setAlert({type:'danger',msg:'Failed'}); }
            }}>✓ Issue</button>
            <button className="btn btn-red btn-sm" onClick={async()=>{
              try { await warrantAPI.action({warrant_id:row.warrant_id,action:'deny',remarks:'Denied'}); reload(); setAlert({type:'warning',msg:'Warrant denied'}); }
              catch { setAlert({type:'danger',msg:'Failed'}); }
            }}>✕ Deny</button>
          </div>
        ) : null
      )}
      renderModal={(reload, setAlert) => (
        <Modal open={open} title="Request Arrest Warrant" onClose={()=>setOpen(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving} onClick={async()=>{
              setSaving(true);
              try { await warrantAPI.request(form); setOpen(false); reload(); setAlert({type:'success',msg:'Warrant requested'}); }
              catch(e){ setAlert2(e.response?.data?.error||'Failed'); } finally{setSaving(false);}
            }}>{saving?<span className="spinner"/>:'Submit Request'}</button>
          </>}>
          {alert2 && <Alert type="danger">{alert2}</Alert>}
          <FormInput label="FIR ID" required value={form.fir_id} onChange={e=>setForm(f=>({...f,fir_id:e.target.value}))} placeholder="FIR reference ID" />
          <FormInput label="Accused Name" required value={form.accused_name} onChange={e=>setForm(f=>({...f,accused_name:e.target.value}))} placeholder="Accused full name" />
        </Modal>
      )}
    />
  );
}

// ── Criminals Page ────────────────────────────────────
export function CriminalsPage() {
  const { can } = useAuth();
  const [open,  setOpen]  = useState(false);
  const [form,  setForm]  = useState({ full_name:'', alias:'', age:'', gender:'male', state_id:'', area:'', offenses:'', bounty:'' });
  const [saving,setSaving]= useState(false);
  const [alert2,setAlert2]= useState(null);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const cols = [
    { key:'name',    label:'Name', render:r=><span style={{color:'var(--red)',fontWeight:600}}>{r.name}</span> },
    { key:'alias',   label:'Alias', render:r=><span style={{fontSize:'.78rem',color:'var(--muted)'}}>{r.alias||'—'}</span> },
    { key:'age',     label:'Age' },
    { key:'gender',  label:'Gender', render:r=><span style={{textTransform:'capitalize'}}>{r.gender||'—'}</span> },
    { key:'state_name',label:'State' },
    { key:'area',    label:'Area' },
    { key:'offenses',label:'Offenses', render:r=><span style={{fontSize:'.78rem'}}>{r.offenses||'—'}</span> },
    { key:'bounty',  label:'Bounty', render:r=>r.bounty>0?<span style={{color:'var(--gold)',fontWeight:600}}>{fmtCurrency(r.bounty)}</span>:'—' },
    { key:'status',  label:'Status', render:r=><StatusBadge status={r.status}/> },
  ];

  return (
    <DataPage
      title="Criminal Records" subtitle="State/area/age-wise criminal database"
      columns={cols} searchField="name"
      fetchData={() => criminalAPI.list().then(r => r.data.data || [])}
      addButton={can('create') && <button className="btn btn-primary btn-sm" onClick={()=>setOpen(true)}>+ Add Criminal</button>}
      renderActions={(row, reload, setAlert) => (
        can('edit') ? (
          <select className="form-input" style={{width:'120px',padding:'.2rem .4rem',fontSize:'.75rem'}}
            defaultValue={row.status}
            onChange={async e=>{
              try { await criminalAPI.update({criminal_id:row.criminal_id,status:e.target.value}); reload(); }
              catch { setAlert({type:'danger',msg:'Failed'}); }
            }}>
            {['at_large','arrested','deceased'].map(s=><option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
          </select>
        ) : null
      )}
      renderModal={(reload,setAlert)=>(
        <Modal open={open} title="Add Criminal Record" onClose={()=>setOpen(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving} onClick={async()=>{
              setSaving(true);
              try { await criminalAPI.create(form); setOpen(false); reload(); setAlert({type:'success',msg:'Criminal record added'}); }
              catch(e){ setAlert2(e.response?.data?.error||'Failed'); } finally{setSaving(false);}
            }}>{saving?<span className="spinner"/>:'Add Record'}</button>
          </>}>
          {alert2 && <Alert type="danger">{alert2}</Alert>}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.6rem'}}>
            <FormInput label="Full Name" required value={form.full_name} onChange={e=>set('full_name',e.target.value)} placeholder="Full name" />
            <FormInput label="Alias" value={form.alias} onChange={e=>set('alias',e.target.value)} placeholder="Known aliases" />
            <FormInput label="Age" type="number" value={form.age} onChange={e=>set('age',e.target.value)} placeholder="Age" />
            <FormSelect label="Gender" value={form.gender} onChange={e=>set('gender',e.target.value)}
              options={[{value:'male',label:'Male'},{value:'female',label:'Female'},{value:'other',label:'Other'}]} />
            <FormInput label="Area" value={form.area} onChange={e=>set('area',e.target.value)} placeholder="Known area" />
            <FormInput label="Bounty (₹)" type="number" value={form.bounty} onChange={e=>set('bounty',e.target.value)} placeholder="0" />
          </div>
          <FormTextarea label="Offenses" rows={2} value={form.offenses} onChange={e=>set('offenses',e.target.value)} placeholder="Theft, Murder, Robbery…" />
        </Modal>
      )}
    />
  );
}

// ── Licenses Page ─────────────────────────────────────
export function LicensesPage() {
  const { isRole } = useAuth();
  const [open,  setOpen]  = useState(false);
  const [form,  setForm]  = useState({ license_type:'', details:'' });
  const [saving,setSaving]= useState(false);
  const [alert2,setAlert2]= useState(null);

  const LICENSE_TYPES = ['arms','loudspeaker','hotel_lodge','browsing_centre','mass_meeting','other'];
  const cols = [
    { key:'app_id',        label:'#', render:r=><span className="monospace" style={{fontSize:'.78rem'}}>#{r.app_id}</span> },
    { key:'applicant_name',label:'Applicant' },
    { key:'license_type',  label:'Type', render:r=><span style={{textTransform:'capitalize'}}>{(r.license_type||'—').replace(/_/g,' ')}</span> },
    { key:'details',       label:'Details', render:r=><span style={{fontSize:'.78rem',color:'var(--muted)'}}>{r.details||'—'}</span> },
    { key:'status',        label:'Status', render:r=><StatusBadge status={r.status}/> },
    { key:'reviewed_by_name',label:'Reviewed By' },
    { key:'applied_at',    label:'Applied', render:r=>fmtDate(r.applied_at) },
  ];

  return (
    <DataPage
      title="License Applications" subtitle="Arms, loudspeaker, hotel, event licenses"
      columns={cols}
      fetchData={() => licenseAPI.list().then(r => r.data.data || [])}
      addButton={isRole('citizen') && <button className="btn btn-primary btn-sm" onClick={()=>setOpen(true)}>+ Apply</button>}
      renderActions={(row, reload, setAlert) => (
        isRole('admin','sho','officer') && row.status==='pending' ? (
          <div className="gap-sm">
            <button className="btn btn-green btn-sm" onClick={async()=>{
              try { await licenseAPI.approve({app_id:row.app_id,action:'approve',remarks:'Approved'}); reload(); setAlert({type:'success',msg:'Approved'}); }
              catch { setAlert({type:'danger',msg:'Failed'}); }
            }}>✓ Approve</button>
            <button className="btn btn-red btn-sm" onClick={async()=>{
              try { await licenseAPI.approve({app_id:row.app_id,action:'reject',remarks:'Rejected'}); reload(); setAlert({type:'warning',msg:'Rejected'}); }
              catch { setAlert({type:'danger',msg:'Failed'}); }
            }}>✕ Reject</button>
          </div>
        ) : null
      )}
      renderModal={(reload,setAlert)=>(
        <Modal open={open} title="Apply for License" onClose={()=>setOpen(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving} onClick={async()=>{
              setSaving(true);
              try { await licenseAPI.apply(form); setOpen(false); reload(); setAlert({type:'success',msg:'Application submitted'}); }
              catch(e){ setAlert2(e.response?.data?.error||'Failed'); } finally{setSaving(false);}
            }}>{saving?<span className="spinner"/>:'Submit Application'}</button>
          </>}>
          {alert2 && <Alert type="danger">{alert2}</Alert>}
          <FormSelect label="License Type" required value={form.license_type} onChange={e=>setForm(f=>({...f,license_type:e.target.value}))}
            placeholder="— Select license type —"
            options={LICENSE_TYPES.map(l=>({value:l,label:l.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}))} />
          <FormTextarea label="Details / Purpose" required rows={4} value={form.details} onChange={e=>setForm(f=>({...f,details:e.target.value}))} placeholder="Describe the purpose and details of your license request…" />
        </Modal>
      )}
    />
  );
}

// ── Reports Page ──────────────────────────────────────
export function ReportsPage() {
  const [tab,    setTab]    = useState('daily');
  const [date,   setDate]   = useState(new Date().toISOString().slice(0,10));
  const [data,   setData]   = useState(null);
  const [loading,setLoading]= useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      let res;
      if (tab==='daily')   res = await reportAPI.daily({date});
      if (tab==='crime')   res = await reportAPI.crimeStats();
      if (tab==='wanted')  res = await reportAPI.mostWanted();
      setData(res.data);
    } catch { setData(null); }
    finally { setLoading(false); }
  }, [tab, date]);

  useEffect(() => { loadData(); }, [loadData]);

  const TABS = [{ id:'daily',label:'📅 Daily Report'},{id:'crime',label:'📊 Crime Stats'},{id:'wanted',label:'🚨 Most Wanted'}];

  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="Crime statistics, daily reports, most wanted criminals" />
      <div className="gap-sm" style={{marginBottom:'1.25rem'}}>
        {TABS.map(t=>(
          <button key={t.id} className={`btn ${tab===t.id?'btn-primary':'btn-ghost'} btn-sm`} onClick={()=>setTab(t.id)}>{t.label}</button>
        ))}
        {tab==='daily' && <input type="date" className="form-input" value={date} onChange={e=>setDate(e.target.value)} style={{width:'160px',padding:'.28rem .6rem',fontSize:'.8rem'}} />}
        <button className="btn btn-ghost btn-sm" onClick={loadData}>↺ Refresh</button>
      </div>

      <div className="cops-card">
        {loading ? <LoadingCenter /> : !data ? <EmptyState message="No data. Click Refresh." /> : (
          <div className="cops-card-body">
            {tab==='daily' && (
              <>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem',marginBottom:'1.25rem'}}>
                  <div style={{background:'rgba(37,99,235,.1)',border:'1px solid rgba(37,99,235,.2)',borderRadius:'10px',padding:'1.25rem',textAlign:'center'}}>
                    <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:'2.2rem',fontWeight:700,color:'#60a5fa'}}>{data.complaints?.length||0}</div>
                    <div style={{fontSize:'.78rem',color:'var(--muted)'}}>Total Complaints — {date}</div>
                  </div>
                  <div style={{background:'rgba(239,68,68,.1)',border:'1px solid rgba(239,68,68,.2)',borderRadius:'10px',padding:'1.25rem',textAlign:'center'}}>
                    <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:'2.2rem',fontWeight:700,color:'#f87171'}}>{data.unattended?.length||0}</div>
                    <div style={{fontSize:'.78rem',color:'var(--muted)'}}>Unattended (48h+)</div>
                  </div>
                </div>
                {data.complaints?.length ? (
                  <div className="table-wrap">
                    <table className="cops-table">
                      <thead><tr><th>Crime Type</th><th>Location</th><th>Complainant</th><th>Station</th><th>Status</th></tr></thead>
                      <tbody>{data.complaints.map(r=>(
                        <tr key={r.complaint_id}>
                          <td style={{textTransform:'capitalize'}}>{(r.crime_type||'—').replace(/_/g,' ')}</td>
                          <td>{r.location||'—'}</td>
                          <td>{r.complainant_name||'—'}</td>
                          <td>{r.station_name||'—'}</td>
                          <td><StatusBadge status={r.status}/></td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                ) : <EmptyState message="No complaints on this date." />}
              </>
            )}
            {tab==='crime' && (
              (data.by_type||[]).length ? (() => {
                const max = data.by_type[0]?.total||1;
                return (
                  <div>
                    <div style={{marginBottom:'.75rem',fontSize:'.8rem',color:'var(--muted)'}}>Year: {data.year}</div>
                    {data.by_type.map(r=>(
                      <div key={r.crime_type} style={{display:'flex',alignItems:'center',gap:'.75rem',marginBottom:'.8rem'}}>
                        <span style={{width:'150px',fontSize:'.82rem',color:'#cbd5e1',textTransform:'capitalize'}}>{(r.crime_type||'Other').replace(/_/g,' ')}</span>
                        <div style={{flex:1,background:'rgba(255,255,255,.05)',borderRadius:'4px',height:'8px'}}>
                          <div style={{width:`${Math.round(r.total/max*100)}%`,background:'var(--accent)',height:'8px',borderRadius:'4px'}} />
                        </div>
                        <span style={{width:'40px',textAlign:'right',fontSize:'.82rem',color:'#60a5fa',fontWeight:600}}>{r.total}</span>
                      </div>
                    ))}
                  </div>
                );
              })() : <EmptyState />
            )}
            {tab==='wanted' && (
              (data.data||[]).length ? (
                <div className="table-wrap">
                  <table className="cops-table">
                    <thead><tr><th>Name</th><th>Alias</th><th>Offenses</th><th>State</th><th>Age</th><th>Bounty</th></tr></thead>
                    <tbody>{data.data.map(r=>(
                      <tr key={r.criminal_id}>
                        <td style={{color:'var(--red)',fontWeight:600}}>{r.name}</td>
                        <td style={{color:'var(--muted)',fontSize:'.78rem'}}>{r.alias||'—'}</td>
                        <td style={{fontSize:'.78rem'}}>{r.offenses||'—'}</td>
                        <td>{r.state_name||'—'}</td>
                        <td>{r.age||'—'}</td>
                        <td style={{color:'var(--gold)',fontWeight:600}}>{r.bounty>0?fmtCurrency(r.bounty):'—'}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              ) : <EmptyState message="No wanted criminals found." />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Citizen Portal Page ───────────────────────────────
export function CitizenPortalPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [licenses,   setLicenses]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [tab,        setTab]        = useState('complaints');
  const [cOpen,      setCOpen]      = useState(false);
  const [lOpen,      setLOpen]      = useState(false);
  const [cForm,      setCForm]      = useState({ description:'', location:'', crime_type:'', ps_id:'1' });
  const [lForm,      setLForm]      = useState({ license_type:'', details:'' });
  const [saving,     setSaving]     = useState(false);
  const [alert,      setAlert]      = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [cr, lr] = await Promise.all([complaintAPI.list(), licenseAPI.list()]);
      setComplaints(cr.data.data||[]);
      setLicenses(lr.data.data||[]);
    } catch { }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const CRIME_TYPES = ['theft','robbery','assault','cybercrime','fraud','harassment','other'];
  const LICENSE_TYPES = ['arms','loudspeaker','hotel_lodge','browsing_centre','mass_meeting','other'];

  const meta = { color:'#94a3b8' };
  const initials = (user?.name||'C').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();

  return (
    <div>
      {/* Profile banner */}
      <div style={{ background:'linear-gradient(135deg,rgba(148,163,184,.1),rgba(37,99,235,.06))', border:'1px solid var(--border)', borderRadius:'12px', padding:'1.25rem 1.5rem', marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:'1.25rem' }}>
        <div style={{ width:'52px', height:'52px', borderRadius:'50%', background:'rgba(148,163,184,.15)', border:'2px solid rgba(148,163,184,.3)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Rajdhani',sans-serif", fontSize:'1.4rem', fontWeight:700, color:'#94a3b8' }}>
          {initials}
        </div>
        <div>
          <div style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:'1.3rem', fontWeight:700 }}>{user?.name}</div>
          <div style={{ fontSize:'.78rem', color:'var(--muted)' }}>Citizen Portal — Registered Citizen</div>
        </div>
        <div style={{ marginLeft:'auto', display:'flex', gap:'.5rem' }}>
          <button className="btn btn-primary btn-sm" onClick={()=>setCOpen(true)}>📥 File Complaint</button>
          <button className="btn btn-ghost btn-sm" onClick={()=>setLOpen(true)}>📜 Apply License</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'1rem', marginBottom:'1.25rem' }}>
        <div style={{ background:'var(--panel)', border:'1px solid var(--border)', borderRadius:'10px', padding:'1rem', textAlign:'center' }}>
          <div style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:'1.8rem', fontWeight:700, color:'var(--accent)' }}>{complaints.length}</div>
          <div style={{ fontSize:'.72rem', color:'var(--muted)', textTransform:'uppercase' }}>My Complaints</div>
        </div>
        <div style={{ background:'var(--panel)', border:'1px solid var(--border)', borderRadius:'10px', padding:'1rem', textAlign:'center' }}>
          <div style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:'1.8rem', fontWeight:700, color:'var(--gold)' }}>{licenses.length}</div>
          <div style={{ fontSize:'.72rem', color:'var(--muted)', textTransform:'uppercase' }}>License Applications</div>
        </div>
        <div style={{ background:'var(--panel)', border:'1px solid var(--border)', borderRadius:'10px', padding:'1rem', textAlign:'center' }}>
          <div style={{ fontFamily:"'Rajdhani',sans-serif", fontSize:'1.8rem', fontWeight:700, color:'var(--green)' }}>{complaints.filter(c=>c.status==='closed').length}</div>
          <div style={{ fontSize:'.72rem', color:'var(--muted)', textTransform:'uppercase' }}>Resolved</div>
        </div>
      </div>

      {alert && <Alert type={alert.type} onClose={()=>setAlert(null)}>{alert.msg}</Alert>}

      {/* Tabs */}
      <div className="gap-sm" style={{ marginBottom:'1rem' }}>
        <button className={`btn ${tab==='complaints'?'btn-primary':'btn-ghost'} btn-sm`} onClick={()=>setTab('complaints')}>📥 My Complaints</button>
        <button className={`btn ${tab==='licenses'?'btn-primary':'btn-ghost'} btn-sm`} onClick={()=>setTab('licenses')}>📜 My Licenses</button>
      </div>

      <div className="cops-card">
        {loading ? <LoadingCenter /> : (
          <div className="table-wrap">
            {tab==='complaints' && (
              complaints.length ? (
                <table className="cops-table">
                  <thead><tr><th>#</th><th>Crime Type</th><th>Location</th><th>Filed</th><th>Status</th><th>FIR</th></tr></thead>
                  <tbody>{complaints.map(c=>(
                    <tr key={c.complaint_id}>
                      <td className="monospace" style={{fontSize:'.78rem'}}>#{c.complaint_id}</td>
                      <td style={{textTransform:'capitalize'}}>{(c.crime_type||'—').replace(/_/g,' ')}</td>
                      <td>{c.location||'—'}</td>
                      <td>{fmtDate(c.filed_date)}</td>
                      <td><StatusBadge status={c.status}/></td>
                      <td>{c.fir_number?<span className="badge badge-info monospace" style={{fontSize:'.7rem'}}>{c.fir_number}</span>:'—'}</td>
                    </tr>
                  ))}</tbody>
                </table>
              ) : <EmptyState icon="📥" message="No complaints filed yet." />
            )}
            {tab==='licenses' && (
              licenses.length ? (
                <table className="cops-table">
                  <thead><tr><th>#</th><th>License Type</th><th>Details</th><th>Applied</th><th>Status</th></tr></thead>
                  <tbody>{licenses.map(l=>(
                    <tr key={l.app_id}>
                      <td className="monospace" style={{fontSize:'.78rem'}}>#{l.app_id}</td>
                      <td style={{textTransform:'capitalize'}}>{(l.license_type||'—').replace(/_/g,' ')}</td>
                      <td style={{fontSize:'.78rem',color:'var(--muted)'}}>{l.details||'—'}</td>
                      <td>{fmtDate(l.applied_at)}</td>
                      <td><StatusBadge status={l.status}/></td>
                    </tr>
                  ))}</tbody>
                </table>
              ) : <EmptyState icon="📜" message="No license applications." />
            )}
          </div>
        )}
      </div>

      {/* File complaint modal */}
      <Modal open={cOpen} title="📥 File Complaint" onClose={()=>setCOpen(false)}
        footer={<>
          <button className="btn btn-ghost" onClick={()=>setCOpen(false)}>Cancel</button>
          <button className="btn btn-primary" disabled={saving} onClick={async()=>{
            setSaving(true);
            try { await complaintAPI.create(cForm); setCOpen(false); setAlert({type:'success',msg:'✅ Complaint filed. We will respond within 48 hours.'}); load(); }
            catch(e){ setAlert({type:'danger',msg:e.response?.data?.error||'Failed'}); } finally{setSaving(false);}
          }}>{saving?<span className="spinner"/>:'Submit Complaint'}</button>
        </>}>
        <FormSelect label="Crime Type" required value={cForm.crime_type} onChange={e=>setCForm(f=>({...f,crime_type:e.target.value}))}
          placeholder="— Select crime type —" options={CRIME_TYPES.map(c=>({value:c,label:c.replace(/_/g,' ').replace(/\b\w/g,l=>l.toUpperCase())}))} />
        <FormInput label="Location" required value={cForm.location} onChange={e=>setCForm(f=>({...f,location:e.target.value}))} placeholder="Where did it happen?" />
        <FormTextarea label="Description" required rows={4} value={cForm.description} onChange={e=>setCForm(f=>({...f,description:e.target.value}))} placeholder="Detailed account of the incident…" />
      </Modal>

      {/* Apply license modal */}
      <Modal open={lOpen} title="📜 Apply for License" onClose={()=>setLOpen(false)}
        footer={<>
          <button className="btn btn-ghost" onClick={()=>setLOpen(false)}>Cancel</button>
          <button className="btn btn-primary" disabled={saving} onClick={async()=>{
            setSaving(true);
            try { await licenseAPI.apply(lForm); setLOpen(false); setAlert({type:'success',msg:'✅ Application submitted. Officers will review within 24 hours.'}); load(); }
            catch(e){ setAlert({type:'danger',msg:e.response?.data?.error||'Failed'}); } finally{setSaving(false);}
          }}>{saving?<span className="spinner"/>:'Submit Application'}</button>
        </>}>
        <FormSelect label="License Type" required value={lForm.license_type} onChange={e=>setLForm(f=>({...f,license_type:e.target.value}))}
          placeholder="— Select license type —" options={LICENSE_TYPES.map(l=>({value:l,label:l.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}))} />
        <FormTextarea label="Purpose / Details" required rows={4} value={lForm.details} onChange={e=>setLForm(f=>({...f,details:e.target.value}))} placeholder="Describe the purpose of your application…" />
      </Modal>
    </div>
  );
}

// ── Profile Page ──────────────────────────────────────
export function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = require('react-router-dom').useNavigate();
  const ROLE_META = {
    admin:{label:'Administrator',color:'#f87171'}, sho:{label:'Station In-Charge',color:'#fbbf24'},
    officer:{label:'Police Officer',color:'#60a5fa'}, traffic_inspector:{label:'Traffic Inspector',color:'#34d399'},
    magistrate:{label:'Magistrate',color:'#a78bfa'}, citizen:{label:'Citizen',color:'#94a3b8'},
  };
  const meta = ROLE_META[user?.role]||{label:'User',color:'#94a3b8'};
  const initials = (user?.name||'U').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();

  const PERMS = {
    admin:{create:true,edit:true,delete:true,approve:true,viewAll:true,manageUsers:true},
    sho:{create:true,edit:true,delete:false,approve:true,viewAll:false,manageUsers:false},
    officer:{create:true,edit:true,delete:false,approve:false,viewAll:false,manageUsers:false},
    traffic_inspector:{create:true,edit:true,delete:false,approve:false,viewAll:false,manageUsers:false},
    magistrate:{create:false,edit:false,delete:false,approve:true,viewAll:true,manageUsers:false},
    citizen:{create:false,edit:false,delete:false,approve:false,viewAll:false,manageUsers:false},
  };
  const perms = PERMS[user?.role]||{};

  return (
    <div style={{maxWidth:'700px'}}>
      <PageHeader title="My Profile" subtitle="Account details and permissions" />
      {/* Profile card */}
      <div style={{background:'linear-gradient(135deg,rgba(37,99,235,.12),rgba(139,92,246,.08))',border:'1px solid rgba(37,99,235,.2)',borderRadius:'14px',padding:'1.75rem',marginBottom:'1.25rem',display:'flex',alignItems:'center',gap:'1.5rem'}}>
        <div style={{width:'68px',height:'68px',borderRadius:'50%',background:`${meta.color}18`,border:`2px solid ${meta.color}40`,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"'Rajdhani',sans-serif",fontSize:'1.6rem',fontWeight:700,color:meta.color}}>
          {initials}
        </div>
        <div>
          <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:'1.6rem',fontWeight:700}}>{user?.name}</div>
          <div style={{color:meta.color,fontSize:'.85rem',fontWeight:600}}>{meta.label}</div>
          <div style={{color:'var(--muted)',fontSize:'.78rem',fontFamily:'monospace',marginTop:'.15rem'}}>{user?.badge||user?.email}</div>
        </div>
        <button className="btn btn-red btn-sm" style={{marginLeft:'auto'}} onClick={()=>{logout();navigate('/login');}}>↪ Sign Out</button>
      </div>

      {/* Details */}
      <div className="cops-card" style={{marginBottom:'1rem'}}>
        <div className="cops-card-header"><span className="cops-card-title">Account Details</span></div>
        <div className="cops-card-body">
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
            {[
              {label:'Full Name',value:user?.name},
              {label:'Email',value:user?.email},
              {label:'Role',value:meta.label},
              {label:'Status',value:<span className="badge badge-green">APPROVED</span>},
              {label:'Badge / ID',value:user?.badge||'—'},
              {label:'Station ID',value:user?.ps_id||'—'},
            ].map(f=>(
              <div key={f.label}>
                <div style={{fontSize:'.68rem',color:'#475569',textTransform:'uppercase',letterSpacing:'.5px',marginBottom:'.25rem'}}>{f.label}</div>
                <div style={{fontSize:'.9rem',color:'#e2e8f0',fontWeight:500}}>{f.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Permissions */}
      <div className="cops-card">
        <div className="cops-card-header"><span className="cops-card-title">My Permissions</span></div>
        <div className="cops-card-body">
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:'.75rem'}}>
            {Object.entries(perms).map(([k,v])=>(
              <div key={k} style={{background:v?'rgba(34,197,94,.08)':'rgba(239,68,68,.06)',border:`1px solid ${v?'rgba(34,197,94,.2)':'rgba(239,68,68,.15)'}`,borderRadius:'8px',padding:'.65rem .9rem',display:'flex',alignItems:'center',gap:'.5rem'}}>
                <span style={{color:v?'var(--green)':'var(--red)',fontSize:'.9rem'}}>{v?'✓':'✕'}</span>
                <span style={{fontSize:'.78rem',color:v?'#e2e8f0':'#64748b',textTransform:'capitalize'}}>{k.replace(/([A-Z])/g,' $1')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Stations Page ─────────────────────────────────────
export function StationsPage() {
  const { can } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ zone_id:'1', name:'', address:'', phone:'', email:'', areas_of_control:'' });
  const [saving, setSaving] = useState(false);
  const [alert2, setAlert2] = useState(null);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const cols = [
    { key:'ps_id',         label:'ID',      render: r => <span className="monospace" style={{fontSize:'.78rem'}}>#{r.ps_id}</span> },
    { key:'name',          label:'Station Name' },
    { key:'zone_name',     label:'Zone' },
    { key:'address',       label:'Address', render: r => <span style={{fontSize:'.78rem',color:'var(--muted)'}}>{r.address||'—'}</span> },
    { key:'phone',         label:'Phone' },
    { key:'officer_count', label:'Officers', render: r => <span className="badge badge-info">{r.officer_count||0}</span> },
    { key:'status',        label:'Status',  render: r => <StatusBadge status={r.status} /> },
  ];

  return (
    <DataPage
      title="Police Stations" subtitle="Manage police stations across zones and districts"
      columns={cols} searchField="name"
      fetchData={() => stationAPI.list().then(r => r.data.data || [])}
      addButton={can('create') && <button className="btn btn-primary btn-sm" onClick={()=>setOpen(true)}>+ Add Station</button>}
      renderActions={() => null}
      renderModal={(reload, setAlert) => (
        <Modal open={open} title="Add Police Station" onClose={()=>setOpen(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving} onClick={async()=>{
              setSaving(true);
              try { await stationAPI.create(form); setOpen(false); reload(); setAlert({type:'success',msg:'Station added'}); }
              catch(e){ setAlert2(e.response?.data?.error||'Failed'); } finally{setSaving(false);}
            }}>{saving?<span className="spinner"/>:'Add Station'}</button>
          </>}>
          {alert2 && <Alert type="danger">{alert2}</Alert>}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.6rem'}}>
            <FormInput label="Station Name" required value={form.name} onChange={e=>set('name',e.target.value)} placeholder="e.g. Begumpet PS" />
            <FormInput label="Phone" value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="040-XXXXXXXX" />
            <FormInput label="Email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="ps@gov.in" />
            <FormInput label="Zone ID" value={form.zone_id} onChange={e=>set('zone_id',e.target.value)} placeholder="1" />
          </div>
          <FormInput label="Address" value={form.address} onChange={e=>set('address',e.target.value)} placeholder="Full address" />
          <FormInput label="Areas of Control" value={form.areas_of_control} onChange={e=>set('areas_of_control',e.target.value)} placeholder="Begumpet, Ameerpet…" />
        </Modal>
      )}
    />
  );
}

// ── Officers Page ─────────────────────────────────────
export function OfficersPage() {
  const cols = [
    { key:'id',           label:'ID',     render: r => <span className="monospace" style={{fontSize:'.78rem'}}>#{r.id}</span> },
    { key:'name',         label:'Name' },
    { key:'role',         label:'Role',   render: r => <RoleBadge role={r.role} /> },
    { key:'badge_id',     label:'Badge',  render: r => <span className="monospace" style={{fontSize:'.78rem'}}>{r.badge_id||'—'}</span> },
    { key:'officer_rank', label:'Rank',   render: r => <span style={{fontSize:'.85rem'}}>{r.officer_rank||'—'}</span> },
    { key:'station_name', label:'Station' },
    { key:'phone',        label:'Phone',  render: r => <span style={{fontSize:'.85rem'}}>{r.phone||'—'}</span> },
    { key:'status',       label:'Status', render: r => <StatusBadge status={r.status} /> },
  ];

  return (
    <DataPage
      title="Officers" subtitle="All officers, SHOs and traffic inspectors"
      columns={cols} searchField="name"
      fetchData={() => officerAPI.list().then(r => r.data.data || [])}
      renderActions={() => null}
    />
  );
}

// ── Zones & Districts Page ────────────────────────────
export function ZonesPage() {
  const { can } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ district_id:'1', name:'' });
  const [saving, setSaving] = useState(false);
  const [alert2, setAlert2] = useState(null);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const cols = [
    { key:'zone_id',       label:'ID',       render: r => <span className="monospace" style={{fontSize:'.78rem'}}>#{r.zone_id}</span> },
    { key:'name',          label:'Zone Name' },
    { key:'district_name', label:'District' },
    { key:'state_name',    label:'State' },
  ];

  return (
    <DataPage
      title="Zones & Districts" subtitle="Geographic administrative zones"
      columns={cols} searchField="name"
      fetchData={() => zoneAPI.list().then(r => r.data.data || [])}
      addButton={can('create') && <button className="btn btn-primary btn-sm" onClick={()=>setOpen(true)}>+ Add Zone</button>}
      renderActions={() => null}
      renderModal={(reload, setAlert) => (
        <Modal open={open} title="Add Zone" onClose={()=>setOpen(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving} onClick={async()=>{
              setSaving(true);
              try { await zoneAPI.create(form); setOpen(false); reload(); setAlert({type:'success',msg:'Zone added'}); }
              catch(e){ setAlert2(e.response?.data?.error||'Failed'); } finally{setSaving(false);}
            }}>{saving?<span className="spinner"/>:'Add Zone'}</button>
          </>}>
          {alert2 && <Alert type="danger">{alert2}</Alert>}
          <FormInput label="Zone Name" required value={form.name} onChange={e=>set('name',e.target.value)} placeholder="e.g. North Zone" />
          <FormInput label="District ID" required value={form.district_id} onChange={e=>set('district_id',e.target.value)} placeholder="1" />
        </Modal>
      )}
    />
  );
}

// ── Court Disposal Page ───────────────────────────────
export function CourtDisposalPage() {
  const { can } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ fir_id:'', outcome:'', court_name:'', judge_name:'', disposal_date:'', remarks:'' });
  const [saving, setSaving] = useState(false);
  const [alert2, setAlert2] = useState(null);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const OUTCOMES = ['convicted','acquitted','dismissed','pending_appeal','settled'];

  const cols = [
    { key:'disposal_id', label:'#',        render: r => <span className="monospace" style={{fontSize:'.78rem'}}>#{r.disposal_id}</span> },
    { key:'fir_number',  label:'FIR No.',  render: r => <span className="monospace" style={{fontSize:'.78rem'}}>{r.fir_number||'—'}</span> },
    { key:'outcome',     label:'Outcome',  render: r => <StatusBadge status={r.outcome} /> },
    { key:'court_name',  label:'Court' },
    { key:'judge_name',  label:'Judge' },
    { key:'disposal_date',label:'Date',    render: r => fmtDate(r.disposal_date) },
    { key:'remarks',     label:'Remarks',  render: r => <span style={{fontSize:'.78rem',color:'var(--muted)'}}>{r.remarks||'—'}</span> },
  ];

  return (
    <DataPage
      title="Court Disposal" subtitle="FIR outcomes and court judgements"
      columns={cols} searchField="court_name"
      fetchData={() => courtAPI.list().then(r => r.data.data || [])}
      addButton={can('edit') && <button className="btn btn-primary btn-sm" onClick={()=>setOpen(true)}>+ Add Disposal</button>}
      renderActions={() => null}
      renderModal={(reload, setAlert) => (
        <Modal open={open} title="Add Court Disposal" onClose={()=>setOpen(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving} onClick={async()=>{
              setSaving(true);
              try { await courtAPI.create(form); setOpen(false); reload(); setAlert({type:'success',msg:'Disposal recorded'}); }
              catch(e){ setAlert2(e.response?.data?.error||'Failed'); } finally{setSaving(false);}
            }}>{saving?<span className="spinner"/>:'Save'}</button>
          </>}>
          {alert2 && <Alert type="danger">{alert2}</Alert>}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.6rem'}}>
            <FormInput label="FIR ID" required value={form.fir_id} onChange={e=>set('fir_id',e.target.value)} placeholder="FIR reference ID" />
            <FormSelect label="Outcome" required value={form.outcome} onChange={e=>set('outcome',e.target.value)}
              placeholder="— Select outcome —"
              options={OUTCOMES.map(o=>({value:o,label:o.replace(/_/g,' ').replace(/\b\w/g,l=>l.toUpperCase())}))} />
            <FormInput label="Court Name" value={form.court_name} onChange={e=>set('court_name',e.target.value)} placeholder="e.g. City Civil Court" />
            <FormInput label="Judge Name" value={form.judge_name} onChange={e=>set('judge_name',e.target.value)} placeholder="Judge name" />
            <FormInput label="Disposal Date" type="date" value={form.disposal_date} onChange={e=>set('disposal_date',e.target.value)} />
          </div>
          <FormTextarea label="Remarks" rows={3} value={form.remarks} onChange={e=>set('remarks',e.target.value)} placeholder="Additional notes…" />
        </Modal>
      )}
    />
  );
}

// ── Forum & MQ Page ────────────────────────────────────
export function ForumPage() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title:'', content:'' });
  const [saving, setSaving] = useState(false);
  const [alert2, setAlert2] = useState(null);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const cols = [
    { key:'post_id',       label:'#',       render: r => <span className="monospace" style={{fontSize:'.78rem'}}>#{r.post_id}</span> },
    { key:'title',         label:'Title' },
    { key:'author_name',   label:'Author' },
    { key:'comment_count', label:'Replies', render: r => <span className="badge badge-info">{r.comment_count||0}</span> },
    { key:'created_at',    label:'Posted',  render: r => fmtDate(r.created_at) },
  ];

  return (
    <DataPage
      title="Forum & Polls" subtitle="Internal communication board"
      columns={cols} searchField="title"
      fetchData={() => forumAPI.list().then(r => r.data.data || [])}
      addButton={<button className="btn btn-primary btn-sm" onClick={()=>setOpen(true)}>+ New Post</button>}
      renderActions={() => null}
      renderModal={(reload, setAlert) => (
        <Modal open={open} title="Create Forum Post" onClose={()=>setOpen(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving} onClick={async()=>{
              setSaving(true);
              try { await forumAPI.create(form); setOpen(false); reload(); setAlert({type:'success',msg:'Post created'}); }
              catch(e){ setAlert2(e.response?.data?.error||'Failed'); } finally{setSaving(false);}
            }}>{saving?<span className="spinner"/>:'Post'}</button>
          </>}>
          {alert2 && <Alert type="danger">{alert2}</Alert>}
          <FormInput label="Title" required value={form.title} onChange={e=>set('title',e.target.value)} placeholder="Post title" />
          <FormTextarea label="Content" required rows={5} value={form.content} onChange={e=>set('content',e.target.value)} placeholder="Post content…" />
        </Modal>
      )}
    />
  );
}

// ── Inter-State MQ Page ───────────────────────────────
export function MQPage() {
  const { can } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ to_state_id:'', subject:'', payload:'', fir_id:'' });
  const [saving, setSaving] = useState(false);
  const [alert2, setAlert2] = useState(null);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const STATES = [
    {value:'1',label:'Telangana'},{value:'2',label:'Andhra Pradesh'},
    {value:'3',label:'Karnataka'},{value:'4',label:'Maharashtra'},
    {value:'5',label:'Delhi'},{value:'6',label:'Tamil Nadu'},{value:'7',label:'Uttar Pradesh'},
  ];

  const cols = [
    { key:'msg_id',      label:'#',       render: r => <span className="monospace" style={{fontSize:'.78rem'}}>#{r.msg_id}</span> },
    { key:'to_state',    label:'To State' },
    { key:'payload_xml', label:'Message',  render: r => <span style={{fontSize:'.78rem',color:'var(--muted)'}}>{(r.payload_xml||'').slice(0,60)}…</span> },
    { key:'status',      label:'Status',  render: r => <StatusBadge status={r.status} /> },
    { key:'sent_at',     label:'Sent',    render: r => fmtDate(r.sent_at) },
  ];

  return (
    <DataPage
      title="Inter-State MQ" subtitle="Cross-state intelligence sharing via message queue"
      columns={cols}
      fetchData={() => mqAPI.list().then(r => r.data.data || [])}
      addButton={can('create') && <button className="btn btn-primary btn-sm" onClick={()=>setOpen(true)}>📡 Send Message</button>}
      renderActions={() => null}
      renderModal={(reload, setAlert) => (
        <Modal open={open} title="📡 Send Inter-State Message" onClose={()=>setOpen(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving} onClick={async()=>{
              setSaving(true);
              try { await mqAPI.send(form); setOpen(false); reload(); setAlert({type:'success',msg:'Message queued'}); }
              catch(e){ setAlert2(e.response?.data?.error||'Failed'); } finally{setSaving(false);}
            }}>{saving?<span className="spinner"/>:'Send'}</button>
          </>}>
          {alert2 && <Alert type="danger">{alert2}</Alert>}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.6rem'}}>
            <FormSelect label="Target State" required value={form.to_state_id} onChange={e=>set('to_state_id',e.target.value)}
              placeholder="— Select state —" options={STATES} />
            <FormInput label="Related FIR ID" value={form.fir_id} onChange={e=>set('fir_id',e.target.value)} placeholder="Optional FIR ID" />
          </div>
          <FormInput label="Subject" required value={form.subject} onChange={e=>set('subject',e.target.value)} placeholder="Message subject" />
          <FormTextarea label="Intelligence Payload" required rows={4} value={form.payload} onChange={e=>set('payload',e.target.value)} placeholder="Describe the intelligence…" />
        </Modal>
      )}
    />
  );
}
