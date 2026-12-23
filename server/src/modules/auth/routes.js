import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import {
  DUMMY_PASSWORD_HASH,
  generateRecoveryCode,
  generateSessionToken,
  hashPassword,
  hashRecoveryCode,
  hashToken,
  verifyPassword,
} from "../../lib/crypto.js";
import { clearSessionCookie, setSessionCookie } from "../../lib/cookies.js";
import { AppError, asyncHandler, sendSuccess } from "../../lib/response.js";
import { PUBLIC_USER_SELECT } from "../../lib/selectors.js";
import { env } from "../../config/env.js";
import { authLimiter } from "../../middleware/rateLimit.js";
import { requireAuth } from "../../middleware/auth.js";

const router = Router();

const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,24}$/, "Use 3–24 lowercase letters, numbers, or underscores.");

const passwordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters.")
  .max(128, "Password is too long.");

const registerSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the Terms of Service and Community Guidelines." }),
  }),
});

const loginSchema = z.object({
  username: usernameSchema,
  password: z.string().min(1, "Password is required.").max(128),
});

const recoverSchema = z.object({
  recoveryCode: z
    .string()
    .trim()
    .regex(/^OV-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/i, "Enter your recovery code in the format OV-XXXX-XXXX-XXXX."),
  newPassword: passwordSchema,
});

async function createSessionForUser(tx, userId, label = "Web Session") {
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + env.sessionTtlDays * 24 * 60 * 60 * 1000);

  await tx.session.create({
    data: {
      userId,
      sessionTokenHash: tokenHash,
      label,
      expiresAt,
    },
  });

  return { token, expiresAt };
}

router.post(
  "/register",
  authLimiter,
  asyncHandler(async (req, res) => {
    const parsed = registerSchema.parse(req.body);

    const existing = await prisma.user.findUnique({
      where: { username: parsed.username },
      select: { id: true },
    });
    if (existing) {
      throw new AppError("That username is already taken. Try another handle.", 409, "USERNAME_TAKEN");
    }

    const recoveryCode = generateRecoveryCode();
    const passwordHash = await hashPassword(parsed.password);
    const codeHash = hashRecoveryCode(recoveryCode);

    const { user, session } = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          username: parsed.username,
          passwordHash,
          avatarSeed: parsed.username,
        },
        select: PUBLIC_USER_SELECT,
      });

      await tx.recoveryCode.create({
        data: {
          userId: created.id,
          codeHash,
        },
      });

      await tx.notification.create({
        data: {
          userId: created.id,
          type: "SECURITY",
          message: "Account created. Save your one-time recovery code safely.",
        },
      });

      const createdSession = await createSessionForUser(tx, created.id, "Current Web Session");
      return { user: created, session: createdSession };
    });

    setSessionCookie(res, session.token);

    return sendSuccess(res, {
      statusCode: 201,
      message: "Pseudonymous account created successfully.",
      data: { user, recoveryCode, sessionExpiresAt: session.expiresAt },
    });
  })
);

router.post(
  "/login",
  authLimiter,
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.parse(req.body);

    const userRecord = await prisma.user.findUnique({
      where: { username: parsed.username },
    });

    const passwordValid = await verifyPassword(
      parsed.password,
      userRecord?.passwordHash || DUMMY_PASSWORD_HASH
    );

    if (!userRecord || userRecord.isDeleted || !passwordValid) {
      throw new AppError("Invalid username or password.", 401, "INVALID_CREDENTIALS");
    }

    const session = await createSessionForUser(prisma, userRecord.id, "Web Session");
    setSessionCookie(res, session.token);

    const user = {
      id: userRecord.id,
      username: userRecord.username,
      displayName: userRecord.displayName,
      bio: userRecord.bio,
      avatarSeed: userRecord.avatarSeed,
      followApprovalRequired: userRecord.followApprovalRequired,
      createdAt: userRecord.createdAt,
    };

    return sendSuccess(res, {
      message: "Signed in successfully.",
      data: { user, sessionExpiresAt: session.expiresAt },
    });
  })
);

router.post(
  "/logout",
  requireAuth,
  asyncHandler(async (req, res) => {
    await prisma.session.update({
      where: { id: req.session.id },
      data: { revokedAt: new Date() },
    });
    clearSessionCookie(res);
    return sendSuccess(res, { message: "Logged out successfully." });
  })
);

router.post(
  "/logout-all",
  requireAuth,
  asyncHandler(async (req, res) => {
    await prisma.session.updateMany({
      where: { userId: req.user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    clearSessionCookie(res);
    return sendSuccess(res, { message: "Logged out of all sessions." });
  })
);

router.post(
  "/recover",
  authLimiter,
  asyncHandler(async (req, res) => {
    const parsed = recoverSchema.parse(req.body);
    const codeHash = hashRecoveryCode(parsed.recoveryCode);

    const codeRecord = await prisma.recoveryCode.findFirst({
      where: { codeHash, usedAt: null },
      include: { user: { select: { id: true, isDeleted: true } } },
    });

    if (!codeRecord || codeRecord.user?.isDeleted) {
      throw new AppError("Invalid or already used recovery code.", 400, "INVALID_RECOVERY_CODE");
    }

    const newPasswordHash = await hashPassword(parsed.newPassword);
    const nextRecoveryCode = generateRecoveryCode();
    const nextCodeHash = hashRecoveryCode(nextRecoveryCode);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: codeRecord.userId },
        data: { passwordHash: newPasswordHash },
      });

      await tx.recoveryCode.update({
        where: { id: codeRecord.id },
        data: { usedAt: new Date() },
      });

      await tx.recoveryCode.create({
        data: {
          userId: codeRecord.userId,
          codeHash: nextCodeHash,
        },
      });

      await tx.session.updateMany({
        where: { userId: codeRecord.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      await tx.notification.create({
        data: {
          userId: codeRecord.userId,
          type: "SECURITY",
          message: "Your password was reset using a recovery code.",
        },
      });
    });

    clearSessionCookie(res);

    return sendSuccess(res, {
      message: "Password reset successfully. Save your new recovery code.",
      data: { newRecoveryCode: nextRecoveryCode },
    });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    return sendSuccess(res, {
      message: "Authenticated user retrieved.",
      data: { user: req.user, sessionExpiresAt: req.session.expiresAt },
    });
  })
);

export default router;
