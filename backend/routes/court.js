'use strict';
const router=require('express').Router(),db=require('../config/db');
const {requireAuth,requireRole,respond,clean,intVal}=require('../middlewares/auth');
router.get('/list',requireAuth,async(req,res,next)=>{try{const[rows]=await db.query(`SELECT cd.*,f.fir_number FROM court_disposal cd LEFT JOIN firs f ON cd.fir_id=f.fir_id ORDER BY cd.disposal_date DESC LIMIT 100`);return respond(res,{success:true,data:rows});}catch(err){next(err);}});
router.post('/create',requireAuth,requireRole(['admin','sho']),async(req,res,next)=>{try{const{fir_id,outcome,court_name,judge_name,disposal_date,remarks}=req.body;if(!fir_id||!outcome)return respond(res,{success:false,error:'fir_id and outcome required'},400);const[r]=await db.query('INSERT INTO court_disposal (fir_id,outcome,court_name,judge_name,disposal_date,remarks) VALUES (?,?,?,?,?,?)',[intVal(fir_id),clean(outcome),clean(court_name),clean(judge_name),disposal_date||null,clean(remarks)]);if(['convicted','acquitted'].includes(outcome))await db.query("UPDATE firs SET status='closed' WHERE fir_id=?",[intVal(fir_id)]);return respond(res,{success:true,disposal_id:r.insertId});}catch(err){next(err);}});
module.exports=router;
