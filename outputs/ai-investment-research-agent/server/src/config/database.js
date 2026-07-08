import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "./logger.js";

export async function connectDatabase() {
  if (!env.mongoUri) {
    logger.warn("MONGODB_URI not set. Reports will not persist.");
    return false;
  }

  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 2500 });
    logger.info("MongoDB connected");
    return true;
  } catch (error) {
    logger.warn({ error: error.message }, "MongoDB unavailable. Continuing without persistence.");
    return false;
  }
}
