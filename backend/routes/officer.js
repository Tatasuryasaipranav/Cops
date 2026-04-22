'use strict';
const router=require('express').Router(),db=require('../config/db');
const {requireAuth,requireRole,respond,clean,intVal}=require('../middlewares/auth');
router.get('/list',requireAuth,async(req,res,next)=>{try{const ps_id=intVal(req.query.ps_id)||req.user.ps_id;const[rows]=await db.query(`SELECT u.id,u.name,u.email,u.phone,u.role,u.officer_rank,u.badge_id,u.status,ps.name AS station_name,d.dept_type FROM users u LEFT JOIN police_stations ps ON u.ps_id=ps.ps_id LEFT JOIN departments d ON u.dept_id=d.dept_id WHERE u.role IN ('officer','traffic_inspector','sho') ${ps_id?'AND u.ps_id=?':''} ORDER BY u.name`,ps_id?[ps_id]:[]);return respond(res,{success:true,data:rows});}catch(err){next(err);}});
router.post('/transfer',requireAuth,requireRole(['admin','sho']),async(req,res,next)=>{try{const{officer_id,to_ps_id,reason}=req.body;if(!officer_id||!to_ps_id)return respond(res,{success:false,error:'officer_id and to_ps_id required'},400);await db.query('UPDATE users SET ps_id=? WHERE id=?',[intVal(to_ps_id),intVal(officer_id)]);return respond(res,{success:true,message:'Officer transferred'});}catch(err){next(err);}});
module.exports=router;
