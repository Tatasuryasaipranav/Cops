'use strict';

const router = require('express').Router();
const db = require('../config/db');
const { requireAuth, respond } = require('../middlewares/auth');

router.get('/stats', requireAuth, async (req, res, next) => {
  try {
    // ── STATS ────────────────────────────────────────

    // Active FIRs
    const [[{ activeCases }]] = await db.query(`
      SELECT COUNT(*) AS activeCases 
      FROM firs 
      WHERE status IS NULL OR status NOT IN ('closed')
    `);

    // FIRs Today (FIXED - no JS date)
    const [[{ firsToday }]] = await db.query(`
      SELECT COUNT(*) AS firsToday 
      FROM firs 
      WHERE DATE(filed_date) = CURDATE()
    `);

    // Unattended complaints (FIXED - use created_at)
    const [[{ unattended }]] = await db.query(`
      SELECT COUNT(*) AS unattended 
      FROM complaints 
      WHERE status = 'pending' 
      AND created_at < DATE_SUB(NOW(), INTERVAL 48 HOUR)
    `);

    // Closed this month (FIXED)
    const [[{ closedMonth }]] = await db.query(`
      SELECT COUNT(*) AS closedMonth 
      FROM firs 
      WHERE status = 'closed' 
      AND DATE_FORMAT(filed_date, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')
    `);

    // Stations online
    const [[{ stationsOnline }]] = await db.query(`
      SELECT COUNT(*) AS stationsOnline 
      FROM police_stations 
      WHERE status = 'active'
    `);

    // Officers on duty
    const [[{ officersOnDuty }]] = await db.query(`
      SELECT COUNT(*) AS officersOnDuty 
      FROM users 
      WHERE role IN ('officer','traffic_inspector','sho') 
      AND status = 'APPROVED'
    `);

    // Pending licenses
    const [[{ pendingLicenses }]] = await db.query(`
      SELECT COUNT(*) AS pendingLicenses 
      FROM license_applications 
      WHERE status = 'pending'
    `);

    // Pending warrants
    const [[{ pendingWarrants }]] = await db.query(`
      SELECT COUNT(*) AS pendingWarrants 
      FROM warrants 
      WHERE status = 'pending'
    `);

    // ── RECENT FIRS ─────────────────────────────────

    const [recentFIRs] = await db.query(`
      SELECT 
        f.fir_number,
        f.status,
        f.filed_date,
        f.accused_name,
        ps.name AS station,
        u.name AS officer
      FROM firs f
      LEFT JOIN police_stations ps ON f.ps_id = ps.ps_id
      LEFT JOIN users u ON f.officer_id = u.id
      ORDER BY f.filed_date DESC
      LIMIT 5
    `);

    // ── CRIME BREAKDOWN ─────────────────────────────

    const [crimeBreakdown] = await db.query(`
      SELECT 
        crime_type,
        COUNT(*) AS total 
      FROM complaints 
      WHERE DATE_FORMAT(created_at, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')
      GROUP BY crime_type 
      ORDER BY total DESC 
      LIMIT 8
    `);

    // ── DEPARTMENT LOAD ─────────────────────────────

    const [deptLoad] = await db.query(`
      SELECT 
        d.dept_type,
        COUNT(f.fir_id) AS total 
      FROM departments d
      LEFT JOIN firs f 
        ON f.ps_id = d.ps_id 
        AND (f.status IS NULL OR f.status NOT IN ('closed'))
      GROUP BY d.dept_type 
      ORDER BY total DESC
    `);

    // ── RESPONSE ────────────────────────────────────

    return respond(res, {
      success: true,
      timestamp: new Date().toISOString(),
      stats: {
        active_cases: activeCases,
        firs_today: firsToday,
        unattended,
        closed_month: closedMonth,
        stations_online: stationsOnline,
        officers_on_duty: officersOnDuty,
        pending_licenses: pendingLicenses,
        pending_warrants: pendingWarrants
      },
      recent_firs: recentFIRs,
      crime_breakdown: crimeBreakdown,
      dept_load: deptLoad
    });

  } catch (err) {
    next(err);
  }
});

module.exports = router;