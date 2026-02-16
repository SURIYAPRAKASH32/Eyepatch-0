import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.js";
import cors from "cors";  


dotenv.config();
console.log("Loaded PORT =", process.env.PORT); // Debug

const port = process.env.PORT;

const app = express();
app.use(cors({
  origin:process.env.CLIENT_URL,
  Credentials:true,
}))
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth",authRoutes);
app.listen(port, () => {
  console.log(`running on ${port}`);
});
