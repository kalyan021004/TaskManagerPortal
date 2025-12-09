import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

async function wipeDB() {
  try {
    const uri = process.env.MONGODB_URI;

    console.log("Connecting to MongoDB...");
    await mongoose.connect(uri);

    console.log("Connected. Dropping database...");
    await mongoose.connection.dropDatabase();

    console.log("🔥 All data deleted successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error wiping database:", err);
    process.exit(1);
  }
}

wipeDB();
