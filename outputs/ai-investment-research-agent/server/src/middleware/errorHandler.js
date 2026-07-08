import { logger } from "../config/logger.js";

export function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  logger.error({ error: error.message, stack: error.stack, path: req.path }, "Request failed");

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Internal server error" : error.message,
    details: process.env.NODE_ENV === "development" ? error.stack : undefined
  });
}
