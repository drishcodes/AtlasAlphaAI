import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

export const helmetMiddleware = helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
});

export const corsMiddleware = cors({
  origin: env.clientUrl,
  credentials: true
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 90,
  standardHeaders: true,
  legacyHeaders: false
});

export const researchLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 12,
  message: { success: false, message: "Too many research requests. Please wait a minute." }
});
