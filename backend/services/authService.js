// services/authService.js
'use strict';

const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const crypto = require('crypto');
const db     = require('../config/db');
const env    = require('../config/env');

const ROLE_DEFAULT_STATUS = {
  citizen:           'APPROVED',
  officer:           'PENDING',
  sho:               'PENDING',
  traffic_inspector: 'PENDING',
  magistrate:        'PENDING',
  admin:             'APPROVED',
};

function signToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      name:   user.name,
      email:  user.email,
      role:   user.role,
      status: user.status,
      ps_id:  user.ps_id || null,
      badge:  user.badge_id || null,
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

async function register(body) {
  const {
    name, email, password,
    role = 'citizen',
    aadhaar, phone, state_id,
    badge_id, ps_id, dept_id, officer_rank, // ✅ FIXED
    court_name,
  } = body;

  const validRoles = ['citizen','officer','sho','traffic_inspector','magistrate'];
  if (!validRoles.includes(role))
    throw Object.assign(new Error('Invalid role'), { status: 400 });

  const [existing] = await db.query(
    'SELECT id FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  if (existing.length)
    throw Object.assign(new Error('Email already registered'), { status: 409 });

  const hashed = await bcrypt.hash(password, 12);
  const status = ROLE_DEFAULT_STATUS[role] || 'PENDING';

  const aHash = aadhaar
    ? crypto.createHash('sha256').update(String(aadhaar)).digest('hex')
    : null;

  const [result] = await db.query(
    `INSERT INTO users
       (name, email, password, role, status,
        badge_id, ps_id, dept_id, officer_rank,
        aadhaar_hash, phone, state_id, court_name)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name, email, hashed, role, status,
      badge_id || null,
      ps_id    ? parseInt(ps_id)    : null,
      dept_id  ? parseInt(dept_id)  : null,
      officer_rank || null,   // ✅ FIXED
      aHash,
      phone || null,
      state_id ? parseInt(state_id) : null,
      court_name || null,
    ]
  );

  return { id: result.insertId, role, status };
}

async function login(email, password) {
  const [rows] = await db.query(
    'SELECT * FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  const user = rows[0];
  if (!user)
    throw Object.assign(new Error('Invalid email or password'), { status: 401 });

  const match = await bcrypt.compare(password, user.password);
  if (!match)
    throw Object.assign(new Error('Invalid email or password'), { status: 401 });

  if (user.status === 'PENDING') {
    throw Object.assign(
      new Error('Your account is pending admin approval.'),
      { status: 403, status_code: 'PENDING' }
    );
  }

  if (user.status === 'REJECTED') {
    throw Object.assign(
      new Error('Your account has been rejected.'),
      { status: 403, status_code: 'REJECTED' }
    );
  }

  const token = signToken(user);
  const { password: _pw, aadhaar_hash: _ah, ...safeUser } = user;

  return { token, user: safeUser };
}

module.exports = { register, login };