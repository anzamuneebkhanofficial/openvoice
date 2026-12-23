import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { requestIdMiddleware } from "./middleware/requestId.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { sendSuccess } from "./lib/response.js";

import authRouter from "./modules/auth/routes.js";
import postsRouter from "./modules/posts/routes.js";
import commentsRouter from "./modules/comments/routes.js";
import usersRouter from "./modules/users/routes.js";
import settingsRouter from "./modules/settings/routes.js";
import {
  blocksRouter,
  categoriesRouter,
  followRequestsRouter,
  notificationsRouter,
  reportsRouter,
  searchRouter,
} from "./modules/social/routes.js";

const app = express();

if (env.isProd) {
  app.set("trust proxy", 1);
}

app.use(requestIdMiddleware);
app.use(helmet());
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

// Explicit Origin / CSRF guard for cookie-authenticated state-changing requests
app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    const origin = req.headers.origin;
    if (!origin) {
      return res.status(403).json({
        success: false,
        message: "Origin header is required for state-changing requests.",
        code: "CSRF_ORIGIN_REQUIRED",
        errors: [],
        requestId: req.requestId,
      });
    }
    if (origin !== env.clientOrigin) {
      return res.status(403).json({
        success: false,
        message: "Forbidden cross-origin request.",
        code: "CSRF_ORIGIN_MISMATCH",
        errors: [],
        requestId: req.requestId,
      });
    }
  }
  next();
});

app.get("/api/health", (_req, res) =>
  sendSuccess(res, { message: "OpenVoice API is running.", data: { status: "ok" } })
);

app.use("/api/auth", authRouter);
app.use("/api/posts", postsRouter);
app.use("/api/comments", commentsRouter);
app.use("/api/users", usersRouter);
app.use("/api/follow-requests", followRequestsRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/search", searchRouter);
app.use("/api/blocks", blocksRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/settings", settingsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
