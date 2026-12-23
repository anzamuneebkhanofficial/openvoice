import { ZodError } from "zod";
import { AppError, sendError } from "../lib/response.js";
import { env } from "../config/env.js";

export function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    code: "NOT_FOUND",
    requestId: req.requestId,
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    return sendError(res, {
      statusCode: 400,
      message: "Validation failed.",
      code: "VALIDATION_ERROR",
      errors,
      requestId: req.requestId,
    });
  }

  if (err instanceof AppError) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      code: err.code,
      errors: err.errors,
      requestId: req.requestId,
    });
  }

  if (err?.code === "P2002") {
    return sendError(res, {
      statusCode: 409,
      message: "A record with this value already exists.",
      code: "CONFLICT",
      requestId: req.requestId,
    });
  }

  if (err?.code === "P2025") {
    return sendError(res, {
      statusCode: 404,
      message: "Requested resource was not found.",
      code: "NOT_FOUND",
      requestId: req.requestId,
    });
  }

  console.error(`[${req.requestId}]`, err);

  return sendError(res, {
    statusCode: 500,
    message: env.isProd ? "An unexpected error occurred." : err.message || "Internal server error.",
    code: "INTERNAL_ERROR",
    requestId: req.requestId,
  });
}
