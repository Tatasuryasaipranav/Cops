// routes/admin.js — Admin-only user management
'use strict';

const router = require('express').Router();
const db     = require('../config/db');
const { requireAuth, requireRole, respond, intVal, clean } = require('../middlewares/auth');

const isAdmin = [requireAuth, requireRole(['admin'])];

// GET /api/admin/users — All users with filters
router.get('/users', ...isAdmin, async (req, res, next) => {
  try {
    const { status, role } = req.query;
    let sql = `
      SELECT u.id, u.name, u.email, u.role, u.status,
             u.badge_id, u.officer_rank, u.phone, u.court_name, u.created_at,
             ps.name AS station_name
      FROM users u
      LEFT JOIN police_stations ps ON u.ps_id = ps.ps_id
      WHERE 1=1`;
    const params = [];
    if (status) { sql += ' AND u.status = ?'; params.push(status.toUpperCase()); }
    if (role)   { sql += ' AND u.role = ?';   params.push(role); }
    sql += ' ORDER BY u.created_at DESC LIMIT 200';
    const [rows] = await db.query(sql, params);
    return respond(res, { success: true, data: rows });
  } catch (err) { next(err); }
});

// GET /api/admin/pending-users
router.get('/pending-users', ...isAdmin, async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT u.id, u.name, u.email, u.role, u.status,
             u.badge_id, u.officer_rank, u.phone, u.court_name, u.created_at,
             ps.name AS station_name
      FROM users u
      LEFT JOIN police_stations ps ON u.ps_id = ps.ps_id
      WHERE u.status = 'PENDING'
      ORDER BY u.created_at ASC
    `);
    return respond(res, { success: true, data: rows, count: rows.length });
  } catch (err) { next(err); }
});

// POST /api/admin/approve/:id
router.post('/approve/:id', ...isAdmin, async (req, res, next) => {
  try {
    const userId = intVal(req.params.id);
    if (!userId) return respond(res, { success: false, error: 'Invalid user id' }, 400);

    const [rows] = await db.query('SELECT id, name, role, status FROM users WHERE id = ? LIMIT 1', [userId]);
    if (!rows.length) return respond(res, { success: false, error: 'User not found' }, 404);
    if (rows[0].status === 'APPROVED') return respond(res, { success: false, error: 'Already approved' }, 409);

    await db.query('UPDATE users SET status = ? WHERE id = ?', ['APPROVED', userId]);
    await db.query(
      'INSERT INTO approval_log (user_id, action, admin_id, reason) VALUES (?, ?, ?, ?)',
      [userId, 'APPROVED', req.user.userId, clean(req.body.reason) || null]
    );
    return respond(res, { success: true, message: `User "${rows[0].name}" approved` });
  } catch (err) { next(err); }
});

// POST /api/admin/reject/:id
router.post('/reject/:id', ...isAdmin, async (req, res, next) => {
  try {
    const userId = intVal(req.params.id);
    if (!userId) return respond(res, { success: false, error: 'Invalid user id' }, 400);

    const [rows] = await db.query('SELECT id, name, status FROM users WHERE id = ? LIMIT 1', [userId]);
    if (!rows.length) return respond(res, { success: false, error: 'User not found' }, 404);

    await db.query('UPDATE users SET status = ? WHERE id = ?', ['REJECTED', userId]);
    await db.query(
      'INSERT INTO approval_log (user_id, action, admin_id, reason) VALUES (?, ?, ?, ?)',
      [userId, 'REJECTED', req.user.userId, clean(req.body.reason) || null]
    );
    return respond(res, { success: true, message: `User "${rows[0].name}" rejected` });
  } catch (err) { next(err); }
});

// GET /api/admin/stats
router.get('/stats', ...isAdmin, async (req, res, next) => {
  try {
    const [[{ total }]]   = await db.query("SELECT COUNT(*) AS total   FROM users WHERE role != 'admin'");
    const [[{ pending }]] = await db.query("SELECT COUNT(*) AS pending FROM users WHERE status='PENDING'");
    const [[{ approved }]]= await db.query("SELECT COUNT(*) AS approved FROM users WHERE status='APPROVED'");
    const [[{ rejected }]]= await db.query("SELECT COUNT(*) AS rejected FROM users WHERE status='REJECTED'");
    const [[{ complaints }]]= await db.query("SELECT COUNT(*) AS complaints FROM complaints");
    const [[{ firs }]]    = await db.query("SELECT COUNT(*) AS firs FROM firs");
    return respond(res, { success: true, stats: { total, pending, approved, rejected, complaints, firs } });
  } catch (err) { next(err); }
});

// DELETE /api/admin/user/:id (soft delete via REJECTED)
router.delete('/user/:id', ...isAdmin, async (req, res, next) => {
  try {
    const userId = intVal(req.params.id);
    if (userId === req.user.userId) return respond(res, { success: false, error: 'Cannot delete yourself' }, 400);
    await db.query("UPDATE users SET status='REJECTED' WHERE id=?", [userId]);
    return respond(res, { success: true, message: 'User deactivated' });
  } catch (err) { next(err); }
});

module.exports = router;
