import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { AppError, asyncHandler, sendSuccess } from "../../lib/response.js";
import { CATEGORY_SELECT, PUBLIC_USER_SELECT } from "../../lib/selectors.js";
import { optionalAuth, requireAuth } from "../../middleware/auth.js";
import { writeLimiter } from "../../middleware/rateLimit.js";

const router = Router();

// Notifications
export const notificationsRouter = Router();

notificationsRouter.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const items = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        actor: { select: PUBLIC_USER_SELECT },
      },
    });
    return sendSuccess(res, { message: "Notifications retrieved.", data: items });
  })
);

notificationsRouter.patch(
  "/:id/read",
  requireAuth,
  asyncHandler(async (req, res) => {
    await prisma.notification.updateMany({
      where: { id: req.params.id, userId: req.user.id },
      data: { readAt: new Date() },
    });
    return sendSuccess(res, { message: "Notification marked as read." });
  })
);

notificationsRouter.post(
  "/read-all",
  requireAuth,
  asyncHandler(async (req, res) => {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, readAt: null },
      data: { readAt: new Date() },
    });
    return sendSuccess(res, { message: "All notifications marked as read." });
  })
);

// Follow Requests
export const followRequestsRouter = Router();

followRequestsRouter.post(
  "/:requestId/accept",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const follow = await prisma.follow.findFirst({
      where: { id: req.params.requestId, followingId: req.user.id, status: "PENDING" },
    });
    if (!follow) throw new AppError("Follow request not found.", 404, "NOT_FOUND");

    await prisma.$transaction(async (tx) => {
      await tx.follow.update({
        where: { id: follow.id },
        data: { status: "FOLLOWING" },
      });
      await tx.notification.updateMany({
        where: { requestId: follow.id, userId: req.user.id },
        data: { readAt: new Date(), message: "follow request accepted." },
      });
      await tx.notification.create({
        data: {
          userId: follow.followerId,
          type: "FOLLOW_ACCEPTED",
          actorId: req.user.id,
          message: "accepted your follow request.",
        },
      });
    });

    return sendSuccess(res, { message: "Follow request accepted." });
  })
);

followRequestsRouter.post(
  "/:requestId/decline",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const follow = await prisma.follow.findFirst({
      where: { id: req.params.requestId, followingId: req.user.id, status: "PENDING" },
    });
    if (!follow) throw new AppError("Follow request not found.", 404, "NOT_FOUND");

    await prisma.$transaction(async (tx) => {
      await tx.follow.delete({ where: { id: follow.id } });
      await tx.notification.updateMany({
        where: { requestId: follow.id, userId: req.user.id },
        data: { readAt: new Date(), message: "follow request declined." },
      });
    });

    return sendSuccess(res, { message: "Follow request declined." });
  })
);

// Categories
export const categoriesRouter = Router();

categoriesRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const items = await prisma.category.findMany({
      orderBy: { name: "asc" },
      select: CATEGORY_SELECT,
    });
    return sendSuccess(res, { message: "Categories retrieved.", data: items });
  })
);

categoriesRouter.get(
  "/:slug/posts",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const category = await prisma.category.findUnique({
      where: { slug: req.params.slug },
      select: CATEGORY_SELECT,
    });
    if (!category) throw new AppError("Category not found.", 404, "NOT_FOUND");

    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 30);
    const sort = req.query.sort === "trending" ? "trending" : "latest";
    const posts = await prisma.post.findMany({
      where: { categoryId: category.id, deletedAt: null },
      orderBy:
        sort === "trending"
          ? [{ agreeCount: "desc" }, { createdAt: "desc" }]
          : [{ createdAt: "desc" }],
      take: limit,
      include: {
        author: { select: PUBLIC_USER_SELECT },
        category: { select: CATEGORY_SELECT },
      },
    });
    return sendSuccess(res, {
      message: "Category posts retrieved.",
      data: { category, items: posts.map((p) => ({ ...p, categorySlug: p.category.slug })) },
    });
  })
);

// Search
export const searchRouter = Router();

searchRouter.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim().replace(/^@/, "") : "";
    const type = req.query.type === "users" ? "users" : "opinions";
    const categorySlug = typeof req.query.category === "string" ? req.query.category.trim() : "";

    if (type === "users") {
      const users = await prisma.user.findMany({
        where: {
          isDeleted: false,
          ...(q
            ? {
                OR: [
                  { username: { contains: q, mode: "insensitive" } },
                  { displayName: { contains: q, mode: "insensitive" } },
                  { bio: { contains: q, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        take: 25,
        select: PUBLIC_USER_SELECT,
      });
      return sendSuccess(res, {
        message: "Search completed.",
        data: { users, opinions: [] },
      });
    }

    const opinions = await prisma.post.findMany({
      where: {
        deletedAt: null,
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { content: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        author: { select: PUBLIC_USER_SELECT },
        category: { select: CATEGORY_SELECT },
      },
    });

    return sendSuccess(res, {
      message: "Search completed.",
      data: {
        users: [],
        opinions: opinions.map((p) => ({ ...p, categorySlug: p.category.slug })),
      },
    });
  })
);

// Blocks
export const blocksRouter = Router();

blocksRouter.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const items = await prisma.block.findMany({
      where: { blockerId: req.user.id },
      orderBy: { createdAt: "desc" },
      include: { blocked: { select: PUBLIC_USER_SELECT } },
    });
    return sendSuccess(res, {
      message: "Blocked accounts retrieved.",
      data: items.map((b) => ({ ...b.blocked, blockedAt: b.createdAt })),
    });
  })
);

// Reports
export const reportsRouter = Router();

const reportSchema = z.object({
  targetType: z.enum(["POST", "COMMENT"]),
  targetId: z.string().trim().min(1),
  reason: z.string().trim().min(3).max(120),
  details: z.string().trim().max(1000).optional().default(""),
});

reportsRouter.post(
  "/",
  optionalAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const parsed = reportSchema.parse(req.body);
    const report = await prisma.report.create({
      data: {
        reporterId: req.user?.id || null,
        targetType: parsed.targetType,
        targetId: parsed.targetId,
        reason: parsed.reason,
        details: parsed.details,
      },
      select: { id: true, status: true, createdAt: true },
    });
    return sendSuccess(res, {
      statusCode: 201,
      message: "Report submitted for review.",
      data: report,
    });
  })
);

export default router;
