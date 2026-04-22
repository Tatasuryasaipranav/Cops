'use strict';

const router = require('express').Router();
const db = require('../config/db');
const { requireAuth, requireRole, respond, clean, intVal } = require('../middlewares/auth');

// GET LIST
router.get('/list', requireAuth, async (req, res, next) => {
  try {
    const sid = intVal(req.query.state_id);

    const [rows] = await db.query(`
      SELECT cr.*, s.name AS state_name
      FROM criminals cr
      LEFT JOIN states s ON cr.state_id = s.state_id
      ${sid ? 'WHERE cr.state_id = ?' : ''}
      ORDER BY cr.criminal_id DESC
      LIMIT 200
    `, sid ? [sid] : []);

    return respond(res, { success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

// CREATE
router.post('/create', requireAuth, requireRole(['admin','sho','officer']), async (req, res, next) => {
  try {
    const { full_name, alias, age, gender, state_id, area, offenses, bounty } = req.body;

    if (!full_name)
      return respond(res, { success: false, error: 'full_name required' }, 400);

    const [r] = await db.query(
      `INSERT INTO criminals 
      (name, alias, age, gender, state_id, area, offenses, bounty)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        clean(full_name),
        clean(alias),
        parseInt(age) || null,
        clean(gender),
        intVal(state_id) || null,
        clean(area),
        clean(offenses),
        parseFloat(bounty) || 0
      ]
    );

    return respond(res, { success: true, criminal_id: r.insertId });
  } catch (err) {
    next(err);
  }
});

// UPDATE STATUS
router.post('/update', requireAuth, requireRole(['admin','sho']), async (req, res, next) => {
  try {
    const { criminal_id, status } = req.body;

    await db.query(
      'UPDATE criminals SET status = ? WHERE criminal_id = ?',
      [clean(status), intVal(criminal_id)]
    );

    return respond(res, { success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;