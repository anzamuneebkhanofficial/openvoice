export class AppError extends Error {
  constructor(message, statusCode = 500, code = "INTERNAL_ERROR", errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
  }
}

export function sendSuccess(res, { statusCode = 200, message = "OK", data = null, meta = {} }) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
}

export function sendError(res, { statusCode = 500, message = "Internal server error", code = "INTERNAL_ERROR", errors = [], requestId }) {
  return res.status(statusCode).json({
    success: false,
    message,
    code,
    errors,
    requestId,
  });
}

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
