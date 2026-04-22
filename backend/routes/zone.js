'use strict';
const router=require('express').Router(),db=require('../config/db');
const {requireAuth,requireRole,respond,clean,intVal}=require('../middlewares/auth');
router.get('/list',requireAuth,async(req,res,next)=>{try{const[rows]=await db.query(`SELECT z.*,d.name AS district_name,s.name AS state_name FROM zones z LEFT JOIN districts d ON z.district_id=d.district_id LEFT JOIN states s ON d.state_id=s.state_id ORDER BY z.name`);return respond(res,{success:true,data:rows});}catch(err){next(err);}});
router.get('/districts',requireAuth,async(req,res,next)=>{try{const[rows]=await db.query(`SELECT d.*,s.name AS state_name FROM districts d LEFT JOIN states s ON d.state_id=s.state_id ORDER BY s.name,d.name`);return respond(res,{success:true,data:rows});}catch(err){next(err);}});
router.get('/states',requireAuth,async(req,res,next)=>{try{const[rows]=await db.query('SELECT * FROM states ORDER BY name');return respond(res,{success:true,data:rows});}catch(err){next(err);}});
router.post('/create',requireAuth,requireRole(['admin']),async(req,res,next)=>{try{const{district_id,name}=req.body;if(!district_id||!name)return respond(res,{success:false,error:'district_id and name required'},400);const[r]=await db.query('INSERT INTO zones (district_id,name) VALUES (?,?)',[intVal(district_id),clean(name)]);return respond(res,{success:true,zone_id:r.insertId});}catch(err){next(err);}});
module.exports=router;
