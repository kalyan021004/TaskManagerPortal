import mongoose from "mongoose"
import dotenv from "dotenv";

dotenv.config();

const connectDB =async ()=>{
    try{
        const uri=process.env.NODE_ENV ==="test"? process.env.MONGODB_URI_TEST
        : process.env.MONGODB_URI;

        const conn=await mongoose.connect(uri);
        console.log(`MongoDB Connected :${conn.connection.host}` );
    }catch(err){
        console.log("MonogoDB connection error:",err.message);
        process.exit(1);
    }
};

export default connectDB