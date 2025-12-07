import mongoose from "mongoose";
import app from "../src/app.js";
import request from "supertest";
import dotenv from "dotenv";

dotenv.config();

export const api = request(app);

export const connectTestDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI_TEST);
};

export const clearDB = async () => {
  const collections = await mongoose.connection.db.collections();
  for (const col of collections) {
    await col.deleteMany({});
  }
};

export const closeDB = async () => {
  await mongoose.connection.close();
};
