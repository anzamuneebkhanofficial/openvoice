import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { AppError, asyncHandler, sendSuccess } from "../../lib/response.js";
import { PUBLIC_USER_SELECT } from "../../lib/selectors.js";
import { requireAuth } from "../../middleware/auth.js";
import { writeLimiter } from "../../middleware/rateLimit.js";

const router = Router();

const updateSchema = z.object({
  content: z.string().trim().min(2).max(1500),
});

async function findCommentBranch(tx, postId, rootId) {
  const comments = await tx.comment.findMany({
    where: { postId },
    select: { id: true, parentId: true },
  });
  const childrenByParent = new Map();

  for (const comment of comments) {
    if (!comment.parentId) continue;
    const children = childrenByParent.get(comment.parentId) || [];
    children.push(comment.id);
    childrenByParent.set(comment.parentId, children);
  }

  const branchIds = [];
  const pending = [rootId];
  const visited = new Set();

  while (pending.length > 0) {
    const id = pending.pop();
    if (visited.has(id)) continue;
    visited.add(id);
    branchIds.push(id);
    for (const childId of childrenByParent.get(id) || []) {
      pending.push(childId);
    }
  }

  return branchIds;
}

router.patch(
  "/:commentId",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const parsed = updateSchema.parse(req.body);
    const existing = await prisma.comment.findFirst({
      where: { id: req.params.commentId, deletedAt: null },
      select: { id: true, authorId: true },
    });
    if (!existing) throw new AppError("Comment not found.", 404, "COMMENT_NOT_FOUND");
    if (existing.authorId !== req.user.id) {
      throw new AppError("You can only edit your own comments.", 403, "FORBIDDEN");
    }

    const updated = await prisma.comment.update({
      where: { id: existing.id },
      data: { content: parsed.content },
      include: { author: { select: PUBLIC_USER_SELECT } },
    });
    return sendSuccess(res, { message: "Comment updated.", data: updated });
  })
);

router.delete(
  "/:commentId",
  requireAuth,
  writeLimiter,
  asyncHandler(async (req, res) => {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.comment.findFirst({
        where: { id: req.params.commentId, deletedAt: null },
        select: {
          id: true,
          authorId: true,
          postId: true,
          post: { select: { authorId: true } },
        },
      });
      if (!existing) throw new AppError("Comment not found.", 404, "COMMENT_NOT_FOUND");
      if (existing.authorId !== req.user.id && existing.post.authorId !== req.user.id) {
        throw new AppError(
          "You can only delete your own comments or moderate comments on your opinion.",
          403,
          "FORBIDDEN"
        );
      }

      const branchIds = await findCommentBranch(tx, existing.postId, existing.id);
      const now = new Date();
      const deleted = await tx.comment.updateMany({
        where: { id: { in: branchIds }, deletedAt: null },
        data: { deletedAt: now },
      });

      if (deleted.count > 0) {
        await tx.post.update({
          where: { id: existing.postId },
          data: { commentCount: { decrement: deleted.count } },
        });
      }
    });

    return sendSuccess(res, { message: "Comment deleted." });
  })
);

export default router;
