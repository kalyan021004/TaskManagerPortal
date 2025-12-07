import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import boardRoutes from "./routes/boardRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

dotenv.config();

connectDB();

const app =express();

app.use(
    cors({
        origin:process.env.CLIENT_URL||"http://localhost:5173",
        credentials:true
    })
)
app.use(express.json());
app.use(morgan("dev"))

app.get("/",(req,res)=>{
    res.json({message:"API running"});
})

app.use("/api/auth",authRoutes);
app.use("/api/boards",boardRoutes);
app.use("/api/tasks",taskRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
