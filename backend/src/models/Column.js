import mongoose from "mongoose";

const columnSchema = new mongoose.Schema(
  {
    board: { type: mongoose.Schema.Types.ObjectId, ref: "Board", required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true }, // "todo" | "in-progress" | "done"
    position: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model("Column", columnSchema);
