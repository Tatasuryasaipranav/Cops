// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(() => localStorage.getItem('cops_token'));
  const [loading, setLoading] = useState(true);

  // On mount, verify token is still valid
  useEffect(() => {
    if (!token) { setLoading(false); return; }
    authAPI.me()
      .then(res => setUser(res.data.user))
      .catch(() => { localStorage.removeItem('cops_token'); setToken(null); })
      .finally(() => setLoading(false));
  }, [token]);

  const login = useCallback(async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { token: t, user: u } = res.data;
    localStorage.setItem('cops_token', t);
    setToken(t);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('cops_token');
    setToken(null);
    setUser(null);
  }, []);

  const isRole = useCallback((...roles) => {
    return user && roles.includes(user.role);
  }, [user]);

  const can = useCallback((action) => {
    if (!user) return false;
    const perms = {
      admin:             { create:true,  edit:true,  delete:true,  approve:true,  viewAll:true,  manageUsers:true  },
      sho:               { create:true,  edit:true,  delete:false, approve:true,  viewAll:false, manageUsers:false },
      officer:           { create:true,  edit:true,  delete:false, approve:false, viewAll:false, manageUsers:false },
      traffic_inspector: { create:true,  edit:true,  delete:false, approve:false, viewAll:false, manageUsers:false },
      magistrate:        { create:false, edit:false, delete:false, approve:true,  viewAll:true,  manageUsers:false },
      citizen:           { create:false, edit:false, delete:false, approve:false, viewAll:false, manageUsers:false },
    };
    return perms[user.role]?.[action] || false;
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isRole, can }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
