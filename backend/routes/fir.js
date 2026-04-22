// routes/fir.js
'use strict';
const router = require('express').Router();
const db     = require('../config/db');
const PDFDoc = require('pdfkit');
const { requireAuth, requireRole, respond, clean, intVal } = require('../middlewares/auth');

router.get('/list', requireAuth, async (req, res, next) => {
  try {
    const ps_id = intVal(req.query.ps_id) || req.user.ps_id;
    const [rows] = await db.query(`
      SELECT f.*,ps.name AS station_name,u.name AS officer_name,c.crime_type,c.location AS incident_location
      FROM firs f
      LEFT JOIN police_stations ps ON f.ps_id=ps.ps_id
      LEFT JOIN users u ON f.officer_id=u.id
      LEFT JOIN complaints c ON f.complaint_id=c.complaint_id
      ${ps_id?'WHERE f.ps_id=?':''} ORDER BY f.filed_date DESC LIMIT 200
    `, ps_id ? [ps_id] : []);
    return respond(res, { success:true, data:rows });
  } catch (err) { next(err); }
});

router.post('/create', requireAuth, requireRole(['admin','sho','officer']), async (req, res, next) => {
  try {
    const { complaint_id, sections, accused_name, accused_address, witnesses, description } = req.body;
    if (!complaint_id||!sections||!accused_name||!description)
      return respond(res, { success:false, error:'Required fields missing' }, 400);
    const year = new Date().getFullYear();
    const [[{cnt}]] = await db.query('SELECT COUNT(*) AS cnt FROM firs WHERE YEAR(filed_date)=?',[year]);
    const fir_number = `FIR-${year}-${String(cnt+1).padStart(5,'0')}`;
    const [r] = await db.query(
      `INSERT INTO firs (fir_number,complaint_id,officer_id,ps_id,sections,accused_name,accused_address,witnesses,description)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [fir_number,intVal(complaint_id),req.user.userId,req.user.ps_id||1,
       clean(sections),clean(accused_name),clean(accused_address),clean(witnesses),clean(description)]
    );
    await db.query("UPDATE complaints SET status='fir_filed' WHERE complaint_id=?",[intVal(complaint_id)]);
    return respond(res, { success:true, fir_id:r.insertId, fir_number });
  } catch (err) { next(err); }
});

router.post('/update', requireAuth, requireRole(['admin','sho','officer']), async (req, res, next) => {
  try {
    const { fir_id, status } = req.body;
    const valid = ['open','investigating','charge_sheet_filed','court_hearing','closed'];
    if (!valid.includes(status)) return respond(res,{success:false,error:'Invalid status'},400);
    await db.query('UPDATE firs SET status=? WHERE fir_id=?',[status,intVal(fir_id)]);
    return respond(res, { success:true, message:`FIR updated to ${status}` });
  } catch (err) { next(err); }
});

router.get('/export_pdf', requireAuth, requireRole(['admin','sho','officer','traffic_inspector']), async (req, res, next) => {
  try {
    const fir_id = intVal(req.query.fir_id);
    if (!fir_id) return respond(res,{success:false,error:'fir_id required'},400);
    const [rows] = await db.query(`
      SELECT f.*,ps.name AS station_name,ps.address AS station_address,
             u.name AS officer_name,u.officer_rank,u.badge_id,
             c.crime_type
      FROM firs f
      LEFT JOIN police_stations ps ON f.ps_id=ps.ps_id
      LEFT JOIN users u ON f.officer_id=u.id
      LEFT JOIN complaints c ON f.complaint_id=c.complaint_id
      WHERE f.fir_id=? LIMIT 1
    `,[fir_id]);
    if (!rows.length) return respond(res,{success:false,error:'FIR not found'},404);
    const fir = rows[0];
    res.setHeader('Content-Type','application/pdf');
    res.setHeader('Content-Disposition',`attachment; filename="FIR-${fir.fir_number}.pdf"`);
    const doc = new PDFDoc({ margin:50 });
    doc.pipe(res);
    doc.fontSize(20).font('Helvetica-Bold').text('FIRST INFORMATION REPORT (FIR)',{align:'center'});
    doc.moveDown(0.5);
    doc.fontSize(11).font('Helvetica').text(`Police Station: ${fir.station_name||'N/A'}`,{align:'center'});
    doc.text(`FIR No: ${fir.fir_number}  |  Date: ${new Date(fir.filed_date).toLocaleDateString('en-IN')}`,{align:'center'});
    doc.text(`Status: ${fir.status.replace(/_/g,' ').toUpperCase()}`,{align:'center'});
    doc.moveDown();
    doc.moveTo(50,doc.y).lineTo(550,doc.y).stroke().moveDown();
    const row=(l,v)=>{doc.font('Helvetica-Bold').text(`${l}: `,{continued:true});doc.font('Helvetica').text(v||'N/A');};
    row('Officer',`${fir.officer_name} (${fir.badge_id||'—'})`);
    row('Rank', fir.officer_rank);
    row('Crime Type',fir.crime_type);
    row('IPC Sections',fir.sections);
    doc.moveDown();
    row('Accused Name',fir.accused_name);
    row('Accused Address',fir.accused_address);
    doc.moveDown();
    row('Witnesses',fir.witnesses);
    doc.moveDown();
    doc.font('Helvetica-Bold').text('Incident Description:');
    doc.font('Helvetica').text(fir.description||'N/A');
    doc.moveDown(2);
    doc.text('Officer Signature: ___________________________',{align:'right'});
    doc.end();
  } catch (err) { next(err); }
});

module.exports = router;
