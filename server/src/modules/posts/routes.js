import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { AppError, asyncHandler, sendSuccess } from "../../lib/response.js";
import { CATEGORY_SELECT, PUBLIC_USER_SELECT } from "../../lib/selectors.js";
import { optionalAuth, requireAuth } from "../../middleware/auth.js";
import { writeLimiter } from "../../middleware/rateLimit.js";

const router = Router();

const postCreateSchema = z.object({
  title: z.string().trim().min(10).max(180),
  content: z.string().trim().min(20).max(4000),
  categorySlug: z.string().trim().min(1),
  language: z.enum(["en", "es", "fr", "de", "ar"]).default("en"),
});

const postUpdateSchema = postCreateSchema.partial();

const voteSchema = z.object({
  value: z.enum(["AGREE", "DISAGREE"]),
});

const commentSchema = z.object({
  content: z.string().trim().min(2).max(1500),
  parentId: z.string().trim().optional().nullable(),
});

function formatPost(post, userVote = null) {
  return {
    id: post.id,
    title: post.title,
    content: post.content,
    language: post.language,
    agreeCount: post.agreeCount,
    disagreeCount: post.disagreeCount,
    commentCount: post.commentCount,
    featured: post.featured,
    categorySlug: post.category?.slug || "",
    category: post.category,
    author: post.author,
    userVote,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

async function attachUserVotes(posts, userId) {
  if (!userId || posts.length === 0) {
    return posts.map((p) => formatPost(p, null));
  }
  const votes = await prisma.vote.findMany({
    where: {
      userId,
      postId: { in: posts.map((p) => p.id) },
    },
    select: { postId: true, value: true },
  });
  const voteMap = new Map(votes.map((v) => [v.postId, v.value]));
  return posts.map((p) => formatPost(p, voteMap.get(p.id) || null));
}

// GET /api/posts (cursor pagination for infinite feeds)
router.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 30);
    const sort = req.query.sort === "trending" ? "trending" : "latest";
    const categorySlug = typeof req.query.category === "string" ? req.query.category.trim() : "";
    const scope = typeof req.query.scope === "string" ? req.query.scope.trim() : "explore";
    const cursor = typeof req.query.cursor === "string" && req.query.cursor ? req.query.cursor : null;
    const authorId = typeof req.query.authorId === "string" && req.query.authorId ? req.query.authorId : null;

    const where = { deletedAt: null };

    if (categorySlug) {
      where.category = { slug: categorySlug };
    }
    if (authorId) {
      where.authorId = authorId;
    }

    if (req.user) {
      const blocks = await prisma.block.findMany({
        where: { blockerId: req.user.id },
        select: { blockedId: true },
      });
      if (blocks.length > 0) {
        where.authorId = {
          ...(typeof where.authorId === "object" ? where.authorId : {}),
          notIn: blocks.map((b) => b.blockedId),
        };
      }
    }

    if (scope === "following") {
      if (!req.user) {
        return sendSuccess(res, {
          message: "Following feed retrieved.",
          data: { items: [], nextCursor: null, hasMore: false },
        });
      }
      const follows = await prisma.follow.findMany({
        where: { followerId: req.user.id, status: "FOLLOWING" },
        select: { followingId: true },
      });
      const followingIds = follows.map((f) => f.followingId);
      if (followingIds.length === 0) {
        return sendSuccess(res, {
          message: "Following feed retrieved.",
          data: { items: [], nextCursor: null, hasMore: false },
        });
      }
      where.authorId = { in: followingIds };
    }

    const orderBy =
      sort === "trending"
        ? [{ agreeCount: "desc" }, { disagreeCount: "desc" }, { createdAt: "desc" }]
        : [{ createdAt: "desc" }, { id: "desc" }];

    const rows = await prisma.post.findMany({
      where,
      orderBy,
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      include: {
        author: { select: PUBLIC_USER_SELECT },
        category: { select: CATEGORY_SELECT },
      },
    });

    const hasMore = rows.length > limit;
    const slice = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore ? slice[slice.length - 1].id : null;
    const items = await attachUserVotes(slice, req.user?.id);

    return sendSuccess(res, {
      message: "Posts retrieved successfully.",
      data: { items, nextCursor, hasMore },
    });
  })
);

// POST /api/posts
router.post(
  "/",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const parsed = postCreateSchema.parse(req.body);
    const category = await prisma.category.findUnique({
      where: { slug: parsed.categorySlug },
      select: CATEGORY_SELECT,
    });
    if (!category) {
      throw new AppError("Selected category does not exist.", 400, "INVALID_CATEGORY");
    }

    const post = await prisma.post.create({
      data: {
        authorId: req.user.id,
        title: parsed.title,
        content: parsed.content,
        categoryId: category.id,
        language: parsed.language,
      },
      include: {
        author: { select: PUBLIC_USER_SELECT },
        category: { select: CATEGORY_SELECT },
      },
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: "Post created successfully.",
      data: formatPost(post, null),
    });
  })
);

// GET /api/posts/:postId
router.get(
  "/:postId",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const post = await prisma.post.findFirst({
      where: { id: req.params.postId, deletedAt: null },
      include: {
        author: { select: PUBLIC_USER_SELECT },
        category: { select: CATEGORY_SELECT },
      },
    });
    if (!post) {
      throw new AppError("Opinion not found.", 404, "POST_NOT_FOUND");
    }
    const [hydrated] = await attachUserVotes([post], req.user?.id);
    return sendSuccess(res, {
      message: "Post retrieved successfully.",
      data: hydrated,
    });
  })
);

// PATCH /api/posts/:postId
router.patch(
  "/:postId",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const parsed = postUpdateSchema.parse(req.body);
    const existing = await prisma.post.findFirst({
      where: { id: req.params.postId, deletedAt: null },
      select: { id: true, authorId: true },
    });
    if (!existing) throw new AppError("Opinion not found.", 404, "POST_NOT_FOUND");
    if (existing.authorId !== req.user.id) {
      throw new AppError("You can only edit your own opinions.", 403, "FORBIDDEN");
    }

    const updateData = {};
    if (parsed.title !== undefined) updateData.title = parsed.title;
    if (parsed.content !== undefined) updateData.content = parsed.content;
    if (parsed.language !== undefined) updateData.language = parsed.language;
    if (parsed.categorySlug !== undefined) {
      const category = await prisma.category.findUnique({
        where: { slug: parsed.categorySlug },
        select: { id: true },
      });
      if (!category) throw new AppError("Selected category does not exist.", 400, "INVALID_CATEGORY");
      updateData.categoryId = category.id;
    }

    const updated = await prisma.post.update({
      where: { id: existing.id },
      data: updateData,
      include: {
        author: { select: PUBLIC_USER_SELECT },
        category: { select: CATEGORY_SELECT },
      },
    });
    const [hydrated] = await attachUserVotes([updated], req.user.id);
    return sendSuccess(res, {
      message: "Post updated successfully.",
      data: hydrated,
    });
  })
);

// DELETE /api/posts/:postId
router.delete(
  "/:postId",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const existing = await prisma.post.findFirst({
      where: { id: req.params.postId, deletedAt: null },
      select: { id: true, authorId: true },
    });
    if (!existing) throw new AppError("Opinion not found.", 404, "POST_NOT_FOUND");
    if (existing.authorId !== req.user.id) {
      throw new AppError("You can only delete your own opinions.", 403, "FORBIDDEN");
    }

    await prisma.post.update({
      where: { id: existing.id },
      data: { deletedAt: new Date() },
    });

    return sendSuccess(res, { message: "Post deleted successfully." });
  })
);

// POST /api/posts/:postId/vote (transactional toggle/switch)
router.post(
  "/:postId/vote",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const { value } = voteSchema.parse(req.body);
    const { postId } = req.params;

    const result = await prisma.$transaction(async (tx) => {
      const post = await tx.post.findFirst({
        where: { id: postId, deletedAt: null },
        select: { id: true, agreeCount: true, disagreeCount: true },
      });
      if (!post) throw new AppError("Opinion not found.", 404, "POST_NOT_FOUND");

      const existing = await tx.vote.findUnique({
        where: { postId_userId: { postId, userId: req.user.id } },
      });

      let agreeDelta = 0;
      let disagreeDelta = 0;
      let nextVote = value;

      if (!existing) {
        await tx.vote.create({
          data: { postId, userId: req.user.id, value },
        });
        if (value === "AGREE") agreeDelta = 1;
        else disagreeDelta = 1;
      } else if (existing.value === value) {
        await tx.vote.delete({
          where: { postId_userId: { postId, userId: req.user.id } },
        });
        nextVote = null;
        if (value === "AGREE") agreeDelta = -1;
        else disagreeDelta = -1;
      } else {
        await tx.vote.update({
          where: { postId_userId: { postId, userId: req.user.id } },
          data: { value },
        });
        if (value === "AGREE") {
          agreeDelta = 1;
          disagreeDelta = -1;
        } else {
          agreeDelta = -1;
          disagreeDelta = 1;
        }
      }

      const updatedPost = await tx.post.update({
        where: { id: postId },
        data: {
          agreeCount: { increment: agreeDelta },
          disagreeCount: { increment: disagreeDelta },
        },
        select: { id: true, agreeCount: true, disagreeCount: true },
      });

      return { ...updatedPost, userVote: nextVote };
    });

    return sendSuccess(res, {
      message: result.userVote ? `Voted ${result.userVote}.` : "Vote removed.",
      data: result,
    });
  })
);

// GET /api/posts/:postId/comments
router.get(
  "/:postId/comments",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const comments = await prisma.comment.findMany({
      where: { postId: req.params.postId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: PUBLIC_USER_SELECT },
      },
    });
    return sendSuccess(res, {
      message: "Comments retrieved.",
      data: comments,
    });
  })
);

// POST /api/posts/:postId/comments
router.post(
  "/:postId/comments",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const parsed = commentSchema.parse(req.body);
    const { postId } = req.params;

    const created = await prisma.$transaction(async (tx) => {
      const post = await tx.post.findFirst({
        where: { id: postId, deletedAt: null },
        select: { id: true, authorId: true, title: true },
      });
      if (!post) throw new AppError("Opinion not found.", 404, "POST_NOT_FOUND");

      let parentComment = null;
      if (parsed.parentId) {
        parentComment = await tx.comment.findFirst({
          where: { id: parsed.parentId, postId, deletedAt: null },
          select: { id: true, authorId: true },
        });
        if (!parentComment) throw new AppError("Parent comment not found.", 404, "COMMENT_NOT_FOUND");
      }

      const comment = await tx.comment.create({
        data: {
          postId,
          authorId: req.user.id,
          parentId: parsed.parentId || null,
          content: parsed.content,
        },
        include: { author: { select: PUBLIC_USER_SELECT } },
      });

      await tx.post.update({
        where: { id: postId },
        data: { commentCount: { increment: 1 } },
      });

      if (parentComment && parentComment.authorId !== req.user.id) {
        await tx.notification.create({
          data: {
            userId: parentComment.authorId,
            type: "REPLY",
            actorId: req.user.id,
            postId,
            commentId: comment.id,
            message: `replied to your comment on "${post.title.slice(0, 60)}".`,
          },
        });
      } else if (post.authorId !== req.user.id) {
        await tx.notification.create({
          data: {
            userId: post.authorId,
            type: "COMMENT",
            actorId: req.user.id,
            postId,
            commentId: comment.id,
            message: `commented on your opinion "${post.title.slice(0, 60)}".`,
          },
        });
      }

      return comment;
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: "Comment posted.",
      data: created,
    });
  })
);

export default router;
