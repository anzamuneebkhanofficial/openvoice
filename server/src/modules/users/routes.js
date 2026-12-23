import { Router } from "express";
import { prisma } from "../../lib/prisma.js";
import { AppError, asyncHandler, sendSuccess } from "../../lib/response.js";
import { CATEGORY_SELECT, PUBLIC_USER_SELECT } from "../../lib/selectors.js";
import { optionalAuth, requireAuth } from "../../middleware/auth.js";
import { writeLimiter } from "../../middleware/rateLimit.js";

const router = Router();

// GET /api/users/suggested
router.get(
  "/suggested",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 3, 1), 10);
    const users = await prisma.user.findMany({
      where: {
        isDeleted: false,
        ...(req.user ? { id: { not: req.user.id } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: PUBLIC_USER_SELECT,
    });
    return sendSuccess(res, { message: "Suggested profiles retrieved.", data: users });
  })
);

// GET /api/users/:username
router.get(
  "/:username",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findFirst({
      where: { username: req.params.username.toLowerCase(), isDeleted: false },
      select: PUBLIC_USER_SELECT,
    });
    if (!user) throw new AppError("Profile not found.", 404, "USER_NOT_FOUND");

    const [followerCount, followingCount, postCount, followRecord, blockRecord] =
      await Promise.all([
        prisma.follow.count({ where: { followingId: user.id, status: "FOLLOWING" } }),
        prisma.follow.count({ where: { followerId: user.id, status: "FOLLOWING" } }),
        prisma.post.count({ where: { authorId: user.id, deletedAt: null } }),
        req.user
          ? prisma.follow.findUnique({
              where: {
                followerId_followingId: {
                  followerId: req.user.id,
                  followingId: user.id,
                },
              },
              select: { status: true },
            })
          : null,
        req.user
          ? prisma.block.findUnique({
              where: {
                blockerId_blockedId: {
                  blockerId: req.user.id,
                  blockedId: user.id,
                },
              },
              select: { id: true },
            })
          : null,
      ]);

    return sendSuccess(res, {
      message: "Profile retrieved.",
      data: {
        ...user,
        followerCount,
        followingCount,
        postCount,
        isOwnProfile: Boolean(req.user && req.user.id === user.id),
        followStatus: followRecord?.status || null,
        isBlocked: Boolean(blockRecord),
      },
    });
  })
);

// GET /api/users/:username/posts (numeric pagination)
router.get(
  "/:username/posts",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 5, 1), 20);
    const sort = req.query.sort === "trending" ? "trending" : "latest";

    const user = await prisma.user.findFirst({
      where: { username: req.params.username.toLowerCase(), isDeleted: false },
      select: { id: true },
    });
    if (!user) throw new AppError("Profile not found.", 404, "USER_NOT_FOUND");

    const where = { authorId: user.id, deletedAt: null };
    const orderBy =
      sort === "trending"
        ? [{ agreeCount: "desc" }, { disagreeCount: "desc" }, { createdAt: "desc" }]
        : [{ createdAt: "desc" }];

    const [total, posts] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          author: { select: PUBLIC_USER_SELECT },
          category: { select: CATEGORY_SELECT },
        },
      }),
    ]);

    let voteMap = new Map();
    if (req.user && posts.length > 0) {
      const votes = await prisma.vote.findMany({
        where: { userId: req.user.id, postId: { in: posts.map((p) => p.id) } },
        select: { postId: true, value: true },
      });
      voteMap = new Map(votes.map((v) => [v.postId, v.value]));
    }

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return sendSuccess(res, {
      message: "Profile posts retrieved.",
      data: {
        items: posts.map((p) => ({
          ...p,
          categorySlug: p.category.slug,
          userVote: voteMap.get(p.id) || null,
        })),
        page,
        limit,
        total,
        totalPages,
      },
    });
  })
);

// POST /api/users/:username/follow
router.post(
  "/:username/follow",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const target = await prisma.user.findFirst({
      where: { username: req.params.username.toLowerCase(), isDeleted: false },
      select: { id: true, username: true, followApprovalRequired: true },
    });
    if (!target) throw new AppError("User not found.", 404, "USER_NOT_FOUND");
    if (target.id === req.user.id) {
      throw new AppError("You cannot follow yourself.", 400, "INVALID_ACTION");
    }

    const status = target.followApprovalRequired ? "PENDING" : "FOLLOWING";

    const follow = await prisma.$transaction(async (tx) => {
      const record = await tx.follow.upsert({
        where: {
          followerId_followingId: {
            followerId: req.user.id,
            followingId: target.id,
          },
        },
        update: { status },
        create: {
          followerId: req.user.id,
          followingId: target.id,
          status,
        },
      });

      await tx.notification.create({
        data: {
          userId: target.id,
          type: status === "PENDING" ? "FOLLOW_REQUEST" : "NEW_FOLLOWER",
          actorId: req.user.id,
          requestId: status === "PENDING" ? record.id : null,
          message:
            status === "PENDING"
              ? "sent you a follow request."
              : "started following you.",
        },
      });

      return record;
    });

    return sendSuccess(res, {
      message: status === "PENDING" ? "Follow request sent." : `Following @${target.username}.`,
      data: { status: follow.status },
    });
  })
);

// DELETE /api/users/:username/follow
router.delete(
  "/:username/follow",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const target = await prisma.user.findFirst({
      where: { username: req.params.username.toLowerCase(), isDeleted: false },
      select: { id: true, username: true },
    });
    if (!target) throw new AppError("User not found.", 404, "USER_NOT_FOUND");

    await prisma.follow.deleteMany({
      where: { followerId: req.user.id, followingId: target.id },
    });

    return sendSuccess(res, {
      message: `Unfollowed @${target.username}.`,
      data: { status: null },
    });
  })
);

// POST /api/users/:username/block
router.post(
  "/:username/block",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const target = await prisma.user.findFirst({
      where: { username: req.params.username.toLowerCase(), isDeleted: false },
      select: { id: true, username: true },
    });
    if (!target) throw new AppError("User not found.", 404, "USER_NOT_FOUND");
    if (target.id === req.user.id) {
      throw new AppError("You cannot block yourself.", 400, "INVALID_ACTION");
    }

    await prisma.$transaction(async (tx) => {
      await tx.block.upsert({
        where: {
          blockerId_blockedId: { blockerId: req.user.id, blockedId: target.id },
        },
        update: {},
        create: { blockerId: req.user.id, blockedId: target.id },
      });

      await tx.follow.deleteMany({
        where: {
          OR: [
            { followerId: req.user.id, followingId: target.id },
            { followerId: target.id, followingId: req.user.id },
          ],
        },
      });
    });

    return sendSuccess(res, { message: `Blocked @${target.username}.` });
  })
);

// DELETE /api/users/:username/block
router.delete(
  "/:username/block",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const target = await prisma.user.findFirst({
      where: { username: req.params.username.toLowerCase() },
      select: { id: true, username: true },
    });
    if (!target) throw new AppError("User not found.", 404, "USER_NOT_FOUND");

    await prisma.block.deleteMany({
      where: { blockerId: req.user.id, blockedId: target.id },
    });

    return sendSuccess(res, { message: `Unblocked @${target.username}.` });
  })
);

export default router;
