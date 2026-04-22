// src/App.js — Main router (FULLY WIRED — no more Coming Soon placeholders)

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import AppLayout from './components/layout/AppLayout';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AdminUsersPage from './pages/AdminUsersPage';
import ChargeSheets from './pages/ChargeSheets';
import SeizurePage from './pages/SeizurePage';
import CitizenRegistryPage from './pages/CitizenRegistryPage';

import {
  FIRPage,
  ComplaintsPage,
  TrafficPage,
  WarrantsPage,
  CriminalsPage,
  LicensesPage,
  ReportsPage,
  CitizenPortalPage,
  ProfilePage,
  StationsPage,
  OfficersPage,
  ZonesPage,
  CourtDisposalPage,
  ForumPage,
  MQPage,
} from './pages/GenericPages';

import './styles/global.css';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected layout */}
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard"      element={<DashboardPage />} />

            {/* Admin */}
            <Route path="/admin/users"    element={<AdminUsersPage />} />
            <Route path="/admin/pending"  element={<AdminUsersPage />} />

            {/* Police Stations */}
            <Route path="/stations"       element={<StationsPage />} />
            <Route path="/officers"       element={<OfficersPage />} />
            <Route path="/zones"          element={<ZonesPage />} />

            {/* Case management */}
            <Route path="/complaints"     element={<ComplaintsPage />} />
            <Route path="/fir"            element={<FIRPage />} />
            <Route path="/chargesheet"    element={<ChargeSheets />} />
            <Route path="/seizure"        element={<SeizurePage />} />
            <Route path="/court"          element={<CourtDisposalPage />} />
            <Route path="/criminals"      element={<CriminalsPage />} />

            {/* Traffic */}
            <Route path="/traffic"        element={<TrafficPage />} />

            {/* Judicial */}
            <Route path="/warrants"       element={<WarrantsPage />} />

            {/* Citizen services */}
            <Route path="/licenses"       element={<LicensesPage />} />
            <Route path="/citizen-registry" element={<CitizenRegistryPage />} />
            <Route path="/citizen"        element={<CitizenPortalPage />} />

            {/* Intelligence */}
            <Route path="/interstate"     element={<MQPage />} />
            <Route path="/reports"        element={<ReportsPage />} />

            {/* Communication */}
            <Route path="/forum"          element={<ForumPage />} />

            {/* Misc */}
            <Route path="/notifications"  element={<div style={{padding:'2rem',color:'var(--muted)'}}>No notifications yet.</div>} />
            <Route path="/profile"        element={<ProfilePage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
