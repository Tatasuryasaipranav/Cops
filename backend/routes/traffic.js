// routes/traffic.js
'use strict';
const router = require('express').Router();
const db     = require('../config/db');
const PDFDoc = require('pdfkit');
const { requireAuth, requireRole, respond, clean, intVal } = require('../middlewares/auth');

router.get('/list', requireAuth, async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT tc.*,u.name AS inspector_name,u.badge_id FROM traffic_challans tc
      LEFT JOIN users u ON tc.officer_id=u.id
      ORDER BY tc.issued_at DESC LIMIT 100`);
    return respond(res, { success:true, data:rows });
  } catch(err){ next(err); }
});

router.post('/create', requireAuth, requireRole(['admin','sho','officer','traffic_inspector']), async (req, res, next) => {
  try {
    const { vehicle_reg, driver_name, violation_type, fine_amount, location, dl_number, remarks } = req.body;
    const ps_id = intVal(req.body.ps_id) || req.user.ps_id;
    if (!vehicle_reg||!violation_type) return respond(res,{success:false,error:'vehicle_reg and violation_type required'},400);
    if (!ps_id) return respond(res,{success:false,error:'ps_id required'},400);
    const year=new Date().getFullYear();
    const [[{cnt}]]=await db.query('SELECT COUNT(*) AS cnt FROM traffic_challans WHERE YEAR(issued_at)=?',[year]);
    const challan_number=`TC-${year}-${String(cnt+1).padStart(5,'0')}`;
    const [r]=await db.query(
      `INSERT INTO traffic_challans (challan_number,officer_id,ps_id,vehicle_reg,driver_name,violation_type,fine_amount,location,dl_number,remarks,status)
       VALUES (?,?,?,?,?,?,?,?,?,?,'unpaid')`,
      [challan_number,req.user.userId,ps_id,clean(vehicle_reg),clean(driver_name),clean(violation_type),
       parseFloat(fine_amount)||0,clean(location),clean(dl_number),clean(remarks)]
    );
    return respond(res, { success:true, challan_id:r.insertId, challan_number });
  } catch(err){ next(err); }
});

router.get('/export_pdf', requireAuth, async (req, res, next) => {
  try {
    const id=intVal(req.query.challan_id);
    if(!id) return respond(res,{success:false,error:'challan_id required'},400);
    const [rows]=await db.query(`SELECT tc.*,u.name AS inspector_name,u.badge_id FROM traffic_challans tc LEFT JOIN users u ON tc.officer_id=u.id WHERE tc.challan_id=? LIMIT 1`,[id]);
    if(!rows.length) return respond(res,{success:false,error:'Challan not found'},404);
    const c=rows[0];
    res.setHeader('Content-Type','application/pdf');
    res.setHeader('Content-Disposition',`attachment; filename="Challan-${c.challan_number}.pdf"`);
    const doc=new PDFDoc({margin:50}); doc.pipe(res);
    doc.fontSize(18).font('Helvetica-Bold').text('TRAFFIC VIOLATION CHALLAN',{align:'center'});
    doc.fontSize(11).font('Helvetica').text(`Challan No: ${c.challan_number} | Date: ${new Date(c.issued_at).toLocaleDateString('en-IN')}`,{align:'center'});
    doc.moveDown(); doc.moveTo(50,doc.y).lineTo(550,doc.y).stroke().moveDown();
    const row=(l,v)=>{doc.font('Helvetica-Bold').text(`${l}: `,{continued:true});doc.font('Helvetica').text(String(v||'N/A'));};
    row('Vehicle Reg',c.vehicle_reg); row('Driver',c.driver_name); row('DL No',c.dl_number);
    row('Violation',c.violation_type); row('Location',c.location);
    row('Fine Amount',`Rs. ${c.fine_amount}`); row('Status',c.status.toUpperCase());
    row('Inspector',`${c.inspector_name} (${c.badge_id||'—'})`);
    doc.moveDown(2); doc.font('Helvetica-Bold').text('Pay fine within 30 days to avoid further action.',{align:'center'}); doc.end();
  } catch(err){ next(err); }
});

module.exports = router;
