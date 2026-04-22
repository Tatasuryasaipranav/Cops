// server.js — COPS v3 Main Server (FINAL FIXED)
'use strict';

const env          = require('./config/env');   // loads .env first
const express      = require('express');
const cors         = require('cors');
const path         = require('path');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// ─────────────────────────────────────────────
// CORS
// ─────────────────────────────────────────────
app.use(cors({
  origin: [
    env.clientUrl,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    `http://localhost:${env.port}`,
    'http://127.0.0.1:5000'
  ],
  credentials: true,
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
}));

// ─────────────────────────────────────────────
// BODY PARSERS
// ─────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ─────────────────────────────────────────────
// REQUEST LOGGER (DEV ONLY)
// ─────────────────────────────────────────────
if (env.nodeEnv === 'development') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ─────────────────────────────────────────────
// API ROUTES (ALL FIXED + CONSISTENT NAMING)
// ─────────────────────────────────────────────
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/admin',        require('./routes/admin'));
app.use('/api/dashboard',    require('./routes/dashboard'));

// Case management
app.use('/api/complaints',   require('./routes/complaint'));
app.use('/api/firs',         require('./routes/fir'));
app.use('/api/chargesheets', require('./routes/chargesheet'));
app.use('/api/seizures',     require('./routes/seizure'));
app.use('/api/courts',       require('./routes/court'));
app.use('/api/criminals',    require('./routes/criminal'));

// Police & stations
app.use('/api/officers',     require('./routes/officer'));
app.use('/api/stations',     require('./routes/station'));
app.use('/api/zones',        require('./routes/zone'));

// Traffic & warrants
app.use('/api/traffic',      require('./routes/traffic'));
app.use('/api/warrants',     require('./routes/warrant'));   // ✅ FIXED

// Citizen services
app.use('/api/licenses',     require('./routes/license'));
app.use('/api/citizens',     require('./routes/citizen'));

// Reports & communication
app.use('/api/reports',      require('./routes/report'));
app.use('/api/forum',        require('./routes/forum'));
app.use('/api/poll',         require('./routes/poll'));
app.use('/api/mq',           require('./routes/mq'));

// ─────────────────────────────────────────────
// HEALTH CHECK
// ─────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'COPS v3 API running',
    timestamp: new Date().toISOString()
  });
});

// ─────────────────────────────────────────────
// SERVE FRONTEND (PRODUCTION)
// ─────────────────────────────────────────────
if (env.nodeEnv === 'production') {
  const buildPath = path.join(__dirname, '..', 'frontend', 'build');
  app.use(express.static(buildPath));

  app.get('/*', (_req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
  });
}

// ─────────────────────────────────────────────
// 404 HANDLER (API ONLY)
// ─────────────────────────────────────────────
app.use('/api', (_req, res) => {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found'
  });
});

// ─────────────────────────────────────────────
// ERROR HANDLER
// ─────────────────────────────────────────────
app.use(errorHandler);

// ─────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────
app.listen(env.port, () => {
  console.log('');
  console.log('🛡  COPS v3 — Law & Order Automation Platform');
  console.log('   ─────────────────────────────────────────');
  console.log(`   API       → http://localhost:${env.port}/api`);
  console.log(`   Health    → http://localhost:${env.port}/api/health`);
  console.log(`   Frontend  → http://localhost:3000`);
  console.log('');
});