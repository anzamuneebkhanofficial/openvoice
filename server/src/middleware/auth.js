import { prisma } from "../lib/prisma.js";
import { env } from "../config/env.js";
import { hashToken } from "../lib/crypto.js";
import { AppError } from "../lib/response.js";
import { SELF_USER_SELECT } from "../lib/selectors.js";
import { clearSessionCookie } from "../lib/cookies.js";

async function resolveSession(req) {
  const rawToken = req.cookies?.[env.sessionCookieName];
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { sessionTokenHash: tokenHash },
    include: {
      user: { select: SELF_USER_SELECT },
    },
  });

  if (!session || session.revokedAt || session.user?.isDeleted) {
    return null;
  }

  if (session.expiresAt <= new Date()) {
    req.sessionExpired = true;
    return null;
  }

  return session;
}

export async function optionalAuth(req, _res, next) {
  try {
    const session = await resolveSession(req);
    if (session) {
      req.session = session;
      req.user = session.user;
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAuth(req, res, next) {
  try {
    const session = await resolveSession(req);
    if (!session) {
      if (req.cookies?.[env.sessionCookieName]) {
        clearSessionCookie(res);
      }
      return next(
        new AppError(
          req.sessionExpired ? "Session expired, please log in again." : "Authentication required.",
          401,
          req.sessionExpired ? "SESSION_EXPIRED" : "UNAUTHORIZED"
        )
      );
    }
    req.session = session;
    req.user = session.user;
    // Best-effort non-blocking lastSeen update
    prisma.session
      .update({
        where: { id: session.id },
        data: { lastSeenAt: new Date() },
      })
      .catch(() => {});
    next();
  } catch (err) {
    next(err);
  }
}
