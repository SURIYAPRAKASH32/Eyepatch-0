import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import dotenv from "dotenv";
dotenv.config();

export const protect = async (req,res,next)=>{
  try {
    const token = req.cookies.token;
    if (!token){
      return res.status(400).json({message :"invalid credentials"});
    }
    const decoded =jwt.verify(token,process.env,JWT_SECRET);
    const user = await pool.query(`select id , name,email from users where id =$1`,[decoded.id]);

    if(user.rows.length === 0){
      return res.status(400).json({message : "not authoraised"});
    }
    req.user =user.rows[0];
    next();
  }
  catch(err){
    console.log("there has been an err",err.message);
  }
}