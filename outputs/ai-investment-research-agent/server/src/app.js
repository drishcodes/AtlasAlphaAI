import compression from "compression";
import express from "express";
import morgan from "morgan";
import { apiLimiter, corsMiddleware, helmetMiddleware } from "./middleware/security.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { researchRouter } from "./routes/researchRoutes.js";

export function createApp() {
  const app = express();

  app.use(helmetMiddleware);
  app.use(corsMiddleware);
  app.use(apiLimiter);
  app.use(compression());
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan("combined"));

  app.get("/", (req, res) => {
    res.json({ message: "AI Investment Research Agent API is running" });
  });

  app.get("/health", (req, res) => {
    res.json({ status: "ok", service: "ai-investment-research-agent", timestamp: new Date().toISOString() });
  });

  app.use("/api", researchRouter);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
