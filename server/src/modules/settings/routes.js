import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { hashPassword, verifyPassword } from "../../lib/crypto.js";
import { clearSessionCookie } from "../../lib/cookies.js";
import { AppError, asyncHandler, sendSuccess } from "../../lib/response.js";
import { PUBLIC_USER_SELECT } from "../../lib/selectors.js";
import { requireAuth } from "../../middleware/auth.js";
import { writeLimiter } from "../../middleware/rateLimit.js";
import { deleteAccountPermanently } from "../../lib/permanentAccountDeletion.js";

const router = Router();

const profileSchema = z.object({
  displayName: z.string().trim().max(40).optional(),
  bio: z.string().trim().max(200).optional(),
  followApprovalRequired: z.boolean().optional(),
});

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z.string().min(12, "Password must be at least 12 characters.").max(128),
});

const accountDeleteSchema = z.object({
  password: z.string().min(1, "Password is required."),
});

router.patch(
  "/profile",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const parsed = profileSchema.parse(req.body);
    const data = {};
    if (parsed.displayName !== undefined) data.displayName = parsed.displayName;
    if (parsed.bio !== undefined) data.bio = parsed.bio;
    if (parsed.followApprovalRequired !== undefined) {
      data.followApprovalRequired = parsed.followApprovalRequired;
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data,
      select: PUBLIC_USER_SELECT,
    });

    return sendSuccess(res, { message: "Profile updated.", data: { user } });
  })
);

router.patch(
  "/account/password",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const parsed = passwordChangeSchema.parse(req.body);
    const userRecord = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { passwordHash: true },
    });

    const isCurrentValid =
      userRecord && (await verifyPassword(parsed.currentPassword, userRecord.passwordHash));
    if (!isCurrentValid) {
      throw new AppError("Current password is incorrect.", 400, "INVALID_PASSWORD");
    }

    const newPasswordHash = await hashPassword(parsed.newPassword);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: req.user.id },
        data: { passwordHash: newPasswordHash },
      });
      await tx.session.updateMany({
        where: {
          userId: req.user.id,
          revokedAt: null,
          id: { not: req.session.id },
        },
        data: { revokedAt: new Date() },
      });
    });

    return sendSuccess(res, {
      message: "Password updated and other sessions revoked.",
    });
  })
);

router.get(
  "/sessions",
  requireAuth,
  asyncHandler(async (req, res) => {
    const sessions = await prisma.session.findMany({
      where: { userId: req.user.id, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { lastSeenAt: "desc" },
      select: {
        id: true,
        label: true,
        createdAt: true,
        lastSeenAt: true,
      },
    });

    return sendSuccess(res, {
      message: "Active sessions retrieved.",
      data: sessions.map((s) => ({
        id: s.id,
        label: s.id === req.session.id ? "Current Web Session" : s.label,
        detail:
          s.id === req.session.id
            ? "Active now · Necessary authentication cookie"
            : `Last active ${s.lastSeenAt.toISOString().slice(0, 10)}`,
        isCurrent: s.id === req.session.id,
        createdAt: s.createdAt,
        lastSeenAt: s.lastSeenAt,
      })),
    });
  })
);

router.delete(
  "/sessions/:sessionId",
  requireAuth,
  asyncHandler(async (req, res) => {
    await prisma.session.updateMany({
      where: { id: req.params.sessionId, userId: req.user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return sendSuccess(res, { message: "Session revoked." });
  })
);

router.post(
  "/sessions/revoke-others",
  requireAuth,
  asyncHandler(async (req, res) => {
    await prisma.session.updateMany({
      where: {
        userId: req.user.id,
        revokedAt: null,
        id: { not: req.session.id },
      },
      data: { revokedAt: new Date() },
    });
    return sendSuccess(res, { message: "All other sessions revoked." });
  })
);

router.delete(
  "/account",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const parsed = accountDeleteSchema.parse(req.body);

    await prisma.$transaction(
      (tx) => deleteAccountPermanently(tx, req.user.id, parsed.password),
      { timeout: 60000 }
    );

    clearSessionCookie(res);
    return sendSuccess(res, { message: "Account deleted." });
  })
);

export default router;
