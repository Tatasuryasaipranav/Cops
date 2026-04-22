// src/utils/api.js — Axios instance with JWT interceptors
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('cops_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally → redirect to login
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cops_token');
      localStorage.removeItem('cops_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me:       ()     => api.get('/auth/me'),
};

// ── Admin ─────────────────────────────────────────────
export const adminAPI = {
  stats:        ()           => api.get('/admin/stats'),
  users:        (params)     => api.get('/admin/users', { params }),
  pendingUsers: ()           => api.get('/admin/pending-users'),
  approve:      (id, reason) => api.post(`/admin/approve/${id}`, { reason }),
  reject:       (id, reason) => api.post(`/admin/reject/${id}`,  { reason }),
  deleteUser:   (id)         => api.delete(`/admin/user/${id}`),
};

// ── Dashboard ─────────────────────────────────────────
export const dashboardAPI = {
  stats: () => api.get('/dashboard/stats'),
};

// ── Complaints ───────────────────────────────────────
// Backend mounts at /api/complaints/*
export const complaintAPI = {
  list:   (params) => api.get('/complaints/list', { params }),
  create: (data)   => api.post('/complaints/create', data),
  assign: (data)   => api.post('/complaints/assign', data),
};

// ── FIR ──────────────────────────────────────────────
// Backend mounts at /api/firs/*
export const firAPI = {
  list:      (params) => api.get('/firs/list', { params }),
  create:    (data)   => api.post('/firs/create', data),
  update:    (data)   => api.post('/firs/update', data),
  exportPDF: (fir_id) => api.get(`/firs/export_pdf?fir_id=${fir_id}`, { responseType: 'blob' }),
};

// ── Traffic ──────────────────────────────────────────
// Backend mounts at /api/traffic/* (already correct)
export const trafficAPI = {
  list:      (params)     => api.get('/traffic/list', { params }),
  create:    (data)       => api.post('/traffic/create', data),
  exportPDF: (challan_id) => api.get(`/traffic/export_pdf?challan_id=${challan_id}`, { responseType: 'blob' }),
};

// ── Warrant ──────────────────────────────────────────
// Backend mounts at /api/warrants/*
export const warrantAPI = {
  list:    () => api.get('/warrants/list'),
  request: (data) => api.post('/warrants/request', data),
  action:  (data) => api.post('/warrants/action',  data),
};

// ── Criminal ─────────────────────────────────────────
// Backend mounts at /api/criminals/*
export const criminalAPI = {
  list:   (params) => api.get('/criminals/list', { params }),
  create: (data)   => api.post('/criminals/create', data),
  update: (data)   => api.post('/criminals/update', data),
};

// ── Station ──────────────────────────────────────────
// Backend mounts at /api/stations/*
export const stationAPI = {
  list:   () => api.get('/stations/list'),
  create: (data) => api.post('/stations/create', data),
  update: (data) => api.post('/stations/update', data),
};

// ── Zone ─────────────────────────────────────────────
// Backend mounts at /api/zones/*
export const zoneAPI = {
  list:      () => api.get('/zones/list'),
  districts: () => api.get('/zones/districts'),
  states:    () => api.get('/zones/states'),
  create:    (data) => api.post('/zones/create', data),
};

// ── Officer ──────────────────────────────────────────
// Backend mounts at /api/officers/*
export const officerAPI = {
  list:     (params) => api.get('/officers/list', { params }),
  transfer: (data)   => api.post('/officers/transfer', data),
};

// ── License ──────────────────────────────────────────
// Backend mounts at /api/licenses/*
export const licenseAPI = {
  list:    () => api.get('/licenses/list'),
  apply:   (data) => api.post('/licenses/apply', data),
  approve: (data) => api.post('/licenses/approve', data),
};

// ── Reports ──────────────────────────────────────────
// Backend mounts at /api/reports/*
export const reportAPI = {
  daily:      (params) => api.get('/reports/daily', { params }),
  crimeStats: (params) => api.get('/reports/crime_stats', { params }),
  mostWanted: ()       => api.get('/reports/most_wanted'),
};

// ── Charge Sheet ─────────────────────────────────────
// Backend mounts at /api/chargesheets/*
export const csAPI = {
  list:      (params) => api.get('/chargesheets/list', { params }),
  create:    (data)   => api.post('/chargesheets/create', data),
  exportPDF: (cs_id)  => api.get(`/chargesheets/export_pdf?cs_id=${cs_id}`, { responseType: 'blob' }),
};

// ── Seizure ──────────────────────────────────────────
// Backend mounts at /api/seizures/*
export const seizureAPI = {
  list:   () => api.get('/seizures/list'),
  create: (data) => api.post('/seizures/create', data),
};

// ── Court ─────────────────────────────────────────────
// Backend mounts at /api/courts/*
export const courtAPI = {
  list:   () => api.get('/courts/list'),
  create: (data) => api.post('/courts/create', data),
};

// ── Forum ─────────────────────────────────────────────
// Backend mounts at /api/forum/* (already correct)
export const forumAPI = {
  list:    () => api.get('/forum/list'),
  create:  (data) => api.post('/forum/create', data),
  comment: (data) => api.post('/forum/comment', data),
};

// ── Poll ─────────────────────────────────────────────
// Backend mounts at /api/poll/* (already correct)
export const pollAPI = {
  list:   () => api.get('/poll/list'),
  create: (data) => api.post('/poll/create', data),
  vote:   (data) => api.post('/poll/vote', data),
};

// ── MQ ───────────────────────────────────────────────
// Backend mounts at /api/mq/* (already correct)
export const mqAPI = {
  list:    () => api.get('/mq/list'),
  send:    (data) => api.post('/mq/send', data),
  receive: () => api.get('/mq/receive'),
};

// ── Citizen ──────────────────────────────────────────
// Backend mounts at /api/citizens/*
export const citizenAPI = {
  list: () => api.get('/citizens/list'),
};

// ── PDF download helper ──────────────────────────────
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a   = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
