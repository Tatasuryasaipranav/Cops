// routes/auth.js
'use strict';

const router      = require('express').Router();
const authService = require('../services/authService');
const { requireAuth, clean } = require('../middlewares/auth');

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role, aadhaar, phone, state_id,
            badge_id, ps_id, dept_id, officer_rank, court_name } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ success: false, error: 'name, email and password are required' });

    if (password.length < 8)
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters' });

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return res.status(400).json({ success: false, error: 'Invalid email address' });

    const result = await authService.register({
      name: clean(name),
      email: clean(email).toLowerCase(),
      password,
      role: clean(role) || 'citizen',
      aadhaar,
      phone,
      state_id,
      badge_id,
      ps_id,
      dept_id,
      officer_rank,   // ✅ FIXED
      court_name,
    });

    const message = result.status === 'APPROVED'
      ? 'Account created. You can now log in.'
      : 'Registration submitted. Awaiting admin approval.';

    return res.status(201).json({
      success: true,
      message,
      role: result.role,
      status: result.status
    });

  } catch (err) {
    if (err.status) return res.status(err.status).json({ success: false, error: err.message });
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, error: 'Email and password are required' });

    const { token, user } = await authService.login(clean(email).toLowerCase(), password);

    return res.json({ success: true, token, user });

  } catch (err) {
    if (err.status) return res.status(err.status).json({
      success: false,
      error: err.message,
      ...(err.status_code && { status_code: err.status_code }),
    });
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  return res.json({ success: true, user: req.user });
});

module.exports = router;