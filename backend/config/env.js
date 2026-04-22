// config/env.js — Centralized environment config with validation
'use strict';

const path = require('path');
// Load .env from backend root regardless of working directory
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const required = ['DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_SECRET'];
const missing  = required.filter(k => !process.env[k]);
if (missing.length) {
  console.error(`❌  Missing required env vars: ${missing.join(', ')}`);
  console.error('    Create backend/.env — see .env.example');
  process.exit(1);
}

module.exports = {
  port:       parseInt(process.env.PORT)    || 5000,
  nodeEnv:    process.env.NODE_ENV          || 'development',
  clientUrl:  process.env.CLIENT_URL        || 'http://localhost:3000',

  db: {
    host:     process.env.DB_HOST           || 'localhost',
    port:     parseInt(process.env.DB_PORT) || 3306,
    database: process.env.DB_NAME          || 'cops_db',
    user:     process.env.DB_USER          || 'root',
    password: process.env.DB_PASS          || '',
  },

  jwt: {
    secret:    process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN  || '8h',
  },
};
