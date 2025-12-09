import mongoose from "mongoose";
import Board from "./Board.js";

const LaneSchema=new mongoose.Schema(
    {
        board:{type:mongoose.Schema.ObjectId,ref:"Board",required:true},
        name:{type:String,required:true},
        position:{type:Number,default:0}

    },
    {timestamps:true},
);

export default mongoose.model("Lane",LaneSchema);
