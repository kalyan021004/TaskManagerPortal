import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    board: { type: mongoose.Schema.Types.ObjectId, ref: "Board", required: true },
    lane: { type: mongoose.Schema.Types.ObjectId, ref: "Lane", required: true },
    column: { type: mongoose.Schema.Types.ObjectId, ref: "Column", required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    position: { type: Number, default: 0 }, // order inside (lane, column)
    version: { type: Number, default: 1 }
  },
  { timestamps: true }
);

export default mongoose.model("Task", taskSchema);
