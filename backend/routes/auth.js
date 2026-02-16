import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { protect } from "../midleware/auth.js";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();

const cookieOptions = {
  httpOnly : true,
  secure:process.env.NODE_ENV === "production",
  sameSite:'strict',
  maxAge:30*24*60*60*1000
}
const generateToken =(id)=>{
  return jwt.sign({id},process.env.JWT_SECRET,{
    expiresIn:"30d"
  });
}

//register

router.post("/register",async(req,res)=>{
  const {name,email,password}=req.body;
  if(!name || !email||!password){
    return res.status(400).json({message :"pls fill all the datas"});
  }
  
  try{
    const existUser = await pool.query(`select * from users where email = $1`,[email])
  if (existUser.rows.length > 0){
    return res.status(400).json({message : "user already exist"});
  }
  const hashedPassword =await bcrypt.hash(password,10);
    const newUser = await pool.query(`insert into users(name,email,password) values ($1,$2,$3) returning id,name,email`,[name,email,hashedPassword]);
    const token = generateToken(newUser.rows[0].id);
    res.cookie(`token`,token,cookieOptions);
    res.status(201).json({user :newUser.rows[0],token});

  }
  catch(err){
    console.log("there has been an error",err.message);
  }

});

//login

router.post("/login",async (req,res)=>{
  const {email,password}=req.body;
  try{
    if(!email || !password){
      return res.status(400).json({message:"pls fill all the credentials"});}
      const user = await pool.query(`select * from users where email = $1`,[email]);
      if (user.rows.length===0){
        res.status(400).json({message : "invalid credentials"});
      }
      const isAuthorised =await bcrypt.compare(password,user.rows[0].password);
      if(!isAuthorised){
        return res.status(400).json({message:"invalid credentials"})
      };
      const token = generateToken(user.rows[0].id);
      res.cookie('token',token,cookieOptions);
      res.json({user :{id :user.rows[0].id , name : user.rows[0].name ,email :user.rows[0].email}});
    
  }
  catch(err){
    console.log("there has been an err",err.message);
  }
})

// me
router.get("/me",protect,async (req,res)=>{
  res.json(req.user);
});

//logout

router.post("/logout",(req,res)=>{
  res.cookie("token","",{...cookieOptions,maxAge:1});
  res.json({message :"loged out sucessfully"});
});

export default router;