'use strict';
const router=require('express').Router(),db=require('../config/db');
const {requireAuth,requireRole,respond,clean,intVal}=require('../middlewares/auth');
router.get('/list',requireAuth,requireRole(['admin','sho','officer']),async(req,res,next)=>{try{const[rows]=await db.query(`SELECT id,name,email,phone,status,state_id,created_at FROM users WHERE role='citizen' ORDER BY created_at DESC LIMIT 200`);return respond(res,{success:true,data:rows});}catch(err){next(err);}});
module.exports=router;
