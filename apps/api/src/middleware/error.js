import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { sendError } from "../utils/apiResponse.js";

export function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`, "NOT_FOUND");
}

export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || "INTERNAL_ERROR";
  let message = err.message || "Something went wrong";
  let errors = err.errors;

  if (err.name === "ValidationError") {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    message = "Database validation failed";
  } else if (err.code === 11000) {
    statusCode = 409;
    code = "DUPLICATE_KEY";
    const dupField = Object.keys(err.keyValue || {})[0] || "field";
    message = `A record with this ${dupField} already exists`;
  } else if (err.name === "CastError") {
    statusCode = 400;
    code = "INVALID_ID";
    message = "Invalid identifier provided";
  }

  if (statusCode >= 500) {
    logger.error(
      {
        err,
        requestId: req.id,
        method: req.method,
        url: req.originalUrl,
      },
      "Unhandled server error"
    );
    if (env.NODE_ENV === "production") {
      message = "Internal server error";
    }
  }

  return sendError(res, statusCode, message, code, errors);
}
