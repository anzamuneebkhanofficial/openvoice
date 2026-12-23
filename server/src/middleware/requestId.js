import crypto from "node:crypto";

export function requestIdMiddleware(req, res, next) {
  const id = req.headers["x-request-id"] || crypto.randomUUID();
  req.requestId = String(id);
  res.setHeader("x-request-id", req.requestId);
  next();
}
