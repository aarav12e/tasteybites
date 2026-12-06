import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "./logger.js";

export async function connectDB() {
  mongoose.set("strictQuery", true);
  try {
    const conn = await mongoose.connect(env.MONGODB_URI);
    return {
      connected: true,
      host: conn.connection.host,
      name: conn.connection.name,
    };
  } catch (error) {
    logger.error({ err: error }, "MongoDB connection failed");
    throw error;
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
