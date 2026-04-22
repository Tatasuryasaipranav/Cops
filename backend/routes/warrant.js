'use strict';

const router = require('express').Router();
const db = require('../config/db');
const { requireAuth, requireRole, respond, clean, intVal } = require('../middlewares/auth');

// GET ALL WARRANTS — with FIR number and officer info
router.get('/list', requireAuth, async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT
        w.*,
        f.fir_number,
        u_req.name  AS requested_by_name,
        u_mag.name  AS magistrate_name
      FROM warrants w
      LEFT JOIN firs f         ON w.fir_id        = f.fir_id
      LEFT JOIN users u_req    ON w.requested_by  = u_req.id
      LEFT JOIN users u_mag    ON w.reviewed_by   = u_mag.id
      ORDER BY w.warrant_id DESC
      LIMIT 100
    `);
    return respond(res, { success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

// POST /request — officer requests a warrant
router.post('/request', requireAuth, requireRole(['admin', 'sho', 'officer']), async (req, res, next) => {
  try {
    const { fir_id, accused_name } = req.body;
    if (!accused_name)
      return respond(res, { success: false, error: 'accused_name is required' }, 400);

    const [r] = await db.query(
      `INSERT INTO warrants (fir_id, accused_name, requested_by, status)
       VALUES (?, ?, ?, 'pending')`,
      [intVal(fir_id) || null, clean(accused_name), req.user.userId]
    );
    return respond(res, { success: true, warrant_id: r.insertId });
  } catch (err) {
    next(err);
  }
});

// POST /action — magistrate/admin approves or denies
router.post('/action', requireAuth, requireRole(['admin', 'magistrate']), async (req, res, next) => {
  try {
    const { warrant_id, action, remarks } = req.body;
    if (!warrant_id || !['approve', 'deny'].includes(action))
      return respond(res, { success: false, error: 'warrant_id and action (approve|deny) required' }, 400);

    const newStatus = action === 'approve' ? 'approved' : 'denied';

    await db.query(
      `UPDATE warrants
       SET status = ?, magistrate_remarks = ?, reviewed_by = ?, reviewed_at = NOW()
       WHERE warrant_id = ?`,
      [newStatus, clean(remarks || ''), req.user.userId, intVal(warrant_id)]
    );
    return respond(res, { success: true, status: newStatus });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
