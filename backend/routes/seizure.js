'use strict';
const router=require('express').Router(),db=require('../config/db');
const {requireAuth,respond,clean,intVal}=require('../middlewares/auth');
router.get('/list',requireAuth,async(req,res,next)=>{try{const[rows]=await db.query(`SELECT s.*,f.fir_number,u.name AS officer_name FROM property_seizure s LEFT JOIN firs f ON s.fir_id=f.fir_id LEFT JOIN users u ON s.custodian_id=u.id ORDER BY s.seized_at DESC LIMIT 100`);return respond(res,{success:true,data:rows});}catch(err){next(err);}});
router.post('/create',requireAuth,async(req,res,next)=>{try{const{fir_id,item_description,quantity,estimated_value}=req.body;if(!fir_id||!item_description)return respond(res,{success:false,error:'fir_id and item_description required'},400);const[r]=await db.query('INSERT INTO property_seizure (fir_id,custodian_id,item_desc,quantity,estimated_value) VALUES (?,?,?,?,?)',[intVal(fir_id),req.user.userId,clean(item_description),intVal(quantity)||1,parseFloat(estimated_value)||null]);return respond(res,{success:true,seizure_id:r.insertId});}catch(err){next(err);}});
module.exports=router;
