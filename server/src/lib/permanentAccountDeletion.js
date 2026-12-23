import { verifyPassword } from "./crypto.js";
import { AppError } from "./response.js";

const DATABASE_BATCH_SIZE = 500;

export async function deleteAccountPermanently(tx, userId, password) {
  const user = await tx.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true },
  });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new AppError("Password is incorrect.", 400, "INVALID_PASSWORD");
  }

  await permanentlyDeleteUser(tx, userId);
}

export async function collectAccountDeletionData(tx, userId) {
  const ownedPosts = await tx.post.findMany({
    where: { authorId: userId },
    select: { id: true },
  });
  const ownedPostIds = ownedPosts.map((post) => post.id);

  const affectedComments = await tx.$queryRaw`
    WITH RECURSIVE affected_comments AS (
      SELECT c."id", c."postId"
      FROM "Comment" c
      WHERE c."authorId" = ${userId}
      UNION
      SELECT c."id", c."postId"
      FROM "Comment" c
      INNER JOIN "Post" p ON p."id" = c."postId"
      WHERE p."authorId" = ${userId}
      UNION
      SELECT child."id", child."postId"
      FROM "Comment" child
      INNER JOIN affected_comments parent ON child."parentId" = parent."id"
    )
    SELECT DISTINCT "id", "postId"
    FROM affected_comments
  `;

  const userVotes = await tx.vote.findMany({
    where: { userId },
    select: { postId: true },
  });
  const ownedPostIdSet = new Set(ownedPostIds);
  const affectedPostIds = new Set(
    [...affectedComments.map((comment) => comment.postId), ...userVotes.map((vote) => vote.postId)]
      .filter((postId) => !ownedPostIdSet.has(postId))
  );

  return {
    ownedPostIds,
    affectedComments,
    userVotes,
    affectedPostIds: [...affectedPostIds],
  };
}

export async function permanentlyDeleteUser(tx, userId) {
  const { ownedPostIds, affectedComments, affectedPostIds } =
    await collectAccountDeletionData(tx, userId);
  const affectedCommentIds = affectedComments.map((comment) => comment.id);

  await tx.report.deleteMany({ where: { reporterId: userId } });

  for (let index = 0; index < ownedPostIds.length; index += DATABASE_BATCH_SIZE) {
    await tx.report.deleteMany({
      where: {
        targetType: "POST",
        targetId: { in: ownedPostIds.slice(index, index + DATABASE_BATCH_SIZE) },
      },
    });
  }

  for (let index = 0; index < affectedCommentIds.length; index += DATABASE_BATCH_SIZE) {
    await tx.report.deleteMany({
      where: {
        targetType: "COMMENT",
        targetId: {
          in: affectedCommentIds.slice(index, index + DATABASE_BATCH_SIZE),
        },
      },
    });
  }

  await tx.user.delete({ where: { id: userId } });

  if (affectedPostIds.length === 0) return;

  for (let index = 0; index < affectedPostIds.length; index += DATABASE_BATCH_SIZE) {
    const postIds = affectedPostIds.slice(index, index + DATABASE_BATCH_SIZE);
    const [voteCounts, commentCounts] = await Promise.all([
      tx.vote.groupBy({
        by: ["postId", "value"],
        where: { postId: { in: postIds } },
        _count: { _all: true },
      }),
      tx.comment.groupBy({
        by: ["postId"],
        where: { postId: { in: postIds }, deletedAt: null },
        _count: { _all: true },
      }),
    ]);

    const countsByPost = new Map(
      postIds.map((postId) => [
        postId,
        { agreeCount: 0, disagreeCount: 0, commentCount: 0 },
      ])
    );

    for (const voteCount of voteCounts) {
      const counts = countsByPost.get(voteCount.postId);
      if (voteCount.value === "AGREE") counts.agreeCount = voteCount._count._all;
      if (voteCount.value === "DISAGREE") counts.disagreeCount = voteCount._count._all;
    }
    for (const commentCount of commentCounts) {
      countsByPost.get(commentCount.postId).commentCount = commentCount._count._all;
    }

    for (const [postId, counts] of countsByPost) {
      await tx.post.update({ where: { id: postId }, data: counts });
    }
  }
}
