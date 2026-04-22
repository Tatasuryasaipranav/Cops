'use strict';
const router=require('express').Router(),db=require('../config/db');
const {requireAuth,respond,clean,intVal}=require('../middlewares/auth');
router.get('/list',requireAuth,async(req,res,next)=>{try{const[rows]=await db.query(`SELECT f.*,u.name AS author_name,COUNT(fc.reply_id) AS comment_count FROM forum_posts f LEFT JOIN users u ON f.author_id=u.id LEFT JOIN forum_replies fc ON fc.post_id=f.post_id GROUP BY f.post_id ORDER BY f.created_at DESC LIMIT 50`);return respond(res,{success:true,data:rows});}catch(err){next(err);}});
router.post('/create',requireAuth,async(req,res,next)=>{try{const{title,content}=req.body;if(!title||!content)return respond(res,{success:false,error:'title and content required'},400);const[r]=await db.query('INSERT INTO forum_posts (author_id,title,body) VALUES (?,?,?)',[req.user.userId,clean(title),clean(content)]);return respond(res,{success:true,post_id:r.insertId});}catch(err){next(err);}});
router.post('/comment',requireAuth,async(req,res,next)=>{try{const{post_id,content}=req.body;if(!post_id||!content)return respond(res,{success:false,error:'post_id and content required'},400);const[r]=await db.query('INSERT INTO forum_replies (post_id,author_id,body) VALUES (?,?,?)',[intVal(post_id),req.user.userId,clean(content)]);return respond(res,{success:true,comment_id:r.insertId});}catch(err){next(err);}});
module.exports=router;
