// config/db.js — MySQL connection pool with retry logic
'use strict';

const mysql  = require('mysql2/promise');
const env    = require('./env');

// Create pool with only supported mysql2 options (no acquireTimeout)
const pool = mysql.createPool({
  host:               env.db.host,
  port:               env.db.port,
  database:           env.db.database,
  user:               env.db.user,
  password:           env.db.password,
  charset:            'utf8mb4',
  waitForConnections: true,
  connectionLimit:    20,
  queueLimit:         0,
  connectTimeout:     10000,
  // enableKeepAlive to prevent ETIMEDOUT on idle connections
  enableKeepAlive:    true,
  keepAliveInitialDelay: 30000,
});

// Test connection with retry
async function testConnection(retries = 5, delay = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await pool.getConnection();
      console.log(`✅  MySQL connected → ${env.db.host}:${env.db.port}/${env.db.database}`);
      conn.release();
      return true;
    } catch (err) {
      console.error(`❌  MySQL attempt ${attempt}/${retries} failed: ${err.message}`);
      console.error(`    Host: ${env.db.host}  User: ${env.db.user}  DB: ${env.db.database}`);
      if (err.code === 'ER_ACCESS_DENIED_ERROR') {
        console.error('    → Wrong username/password. Check DB_USER and DB_PASS in .env');
        break;
      }
      if (err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED') {
        console.error('    → Cannot reach MySQL. Is the server running?');
      }
      if (attempt < retries) {
        console.log(`    Retrying in ${delay/1000}s…`);
        await new Promise(r => setTimeout(r, delay));
      }
    }
  }
  console.error('❌  Could not connect to MySQL. Server will start but DB calls will fail.');
  return false;
}

testConnection();
module.exports = pool;
