// routes/complaint.js
'use strict';

const router = require('express').Router();
const db = require('../config/db');
const { requireAuth, requireRole, respond, clean, intVal } = require('../middlewares/auth');

// 📥 GET LIST OF COMPLAINTS
router.get('/list', requireAuth, async (req, res, next) => {
  try {
    const { role, userId, ps_id } = req.user;

    let query, params;

    // 👤 Citizen view
    if (role === 'citizen') {
      query = `
        SELECT 
          c.*,
          ps.name AS station_name,
          f.fir_number,
          f.status AS fir_status
        FROM complaints c
        LEFT JOIN police_stations ps ON c.ps_id = ps.ps_id
        LEFT JOIN firs f ON f.complaint_id = c.complaint_id
        WHERE c.complainant_id = ?
        ORDER BY c.created_at DESC
        LIMIT 50
      `;
      params = [userId];

    } else {
      // 👮 Officer/Admin view
      const pId = intVal(req.query.ps_id) || ps_id;

      query = `
        SELECT 
          c.*,
          ps.name AS station_name,
          u.name AS complainant_name,
          f.fir_number,
          f.status AS fir_status
        FROM complaints c
        LEFT JOIN police_stations ps ON c.ps_id = ps.ps_id
        LEFT JOIN users u ON c.complainant_id = u.id
        LEFT JOIN firs f ON f.complaint_id = c.complaint_id
        ${pId ? 'WHERE c.ps_id = ?' : ''}
        ORDER BY c.created_at DESC
        LIMIT 200
      `;

      params = pId ? [pId] : [];
    }

    const [rows] = await db.query(query, params);

    return respond(res, { success: true, data: rows });

  } catch (err) {
    next(err);
  }
});


// 📝 CREATE COMPLAINT
router.post('/create', requireAuth, async (req, res, next) => {
  try {
    const ps_id = intVal(req.body.ps_id) || req.user.ps_id || 1;
    const description = clean(req.body.description);
    const location = clean(req.body.location);
    const crime_type = clean(req.body.crime_type);

    if (!description) {
      return respond(res, { success: false, error: 'description required' }, 400);
    }

    const [result] = await db.query(
      `INSERT INTO complaints 
      (ps_id, complainant_id, description, location, crime_type)
      VALUES (?, ?, ?, ?, ?)`,
      [
        ps_id,
        req.user.userId,
        description,
        location,
        crime_type
      ]
    );

    return respond(res, {
      success: true,
      complaint_id: result.insertId
    });

  } catch (err) {
    next(err);
  }
});


// 👮 ASSIGN COMPLAINT
router.post('/assign', requireAuth, requireRole(['admin', 'sho']), async (req, res, next) => {
  try {
    const { complaint_id, officer_id } = req.body;

    await db.query(
      `UPDATE complaints 
       SET assigned_to = ?, status = 'assigned'
       WHERE complaint_id = ?`,
      [intVal(officer_id), intVal(complaint_id)]
    );

    return respond(res, {
      success: true,
      message: 'Complaint assigned'
    });

  } catch (err) {
    next(err);
  }
});


module.exports = router;