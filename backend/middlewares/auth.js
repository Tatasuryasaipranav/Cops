// middlewares/auth.js — JWT auth + RBAC middleware
'use strict';

const jwt = require('jsonwebtoken');
const env = require('../config/env');

/**
 * Verify JWT token and attach req.user
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'No token provided — please log in' });
  }
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, env.jwt.secret);
    req.user = payload;   // { userId, name, email, role, status, ps_id }
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, error: 'Session expired — please log in again' });
    }
    return res.status(401).json({ success: false, error: 'Invalid token' });
  }
}

/**
 * Require one of the given roles (call after requireAuth)
 */
function requireRole(roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ success: false, error: 'Not authenticated' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied — required role: ${roles.join(' or ')}`,
        yourRole: req.user.role,
      });
    }
    next();
  };
}

/**
 * Check user is APPROVED (not PENDING/REJECTED)
 */
function checkApprovalStatus(req, res, next) {
  if (!req.user) return res.status(401).json({ success: false, error: 'Not authenticated' });
  if (req.user.status === 'PENDING') {
    return res.status(403).json({
      success: false,
      error: 'Your account is pending admin approval. Please wait.',
      status: 'PENDING',
    });
  }
  if (req.user.status === 'REJECTED') {
    return res.status(403).json({
      success: false,
      error: 'Your account has been rejected. Contact the administrator.',
      status: 'REJECTED',
    });
  }
  next();
}

/**
 * Centralized JSON response helper
 */
function respond(res, data, code = 200) {
  return res.status(code).json(data);
}

/**
 * Sanitize string
 */
function clean(val) {
  if (val === undefined || val === null) return '';
  return String(val).trim().replace(/<[^>]+>/g, '');
}

/**
 * Safe integer parse
 */
function intVal(val) {
  const n = parseInt(val);
  return isNaN(n) ? 0 : n;
}

module.exports = { requireAuth, requireRole, checkApprovalStatus, respond, clean, intVal };
