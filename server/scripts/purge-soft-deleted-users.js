import "dotenv/config";
import { prisma } from "../src/lib/prisma.js";
import { collectAccountDeletionData, permanentlyDeleteUser } from "../src/lib/permanentAccountDeletion.js";

const execute = process.argv.includes("--execute");
const expectedConfirmation = "--confirm=permanent-account-purge";
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required.");
}

const parsedDatabaseUrl = new URL(databaseUrl);
const databaseTarget = `${parsedDatabaseUrl.hostname}${parsedDatabaseUrl.port ? `:${parsedDatabaseUrl.port}` : ""}${parsedDatabaseUrl.pathname}`;
const expectedTarget = process.argv.find((arg) => arg.startsWith("--target="))?.slice("--target=".length);

try {
  const legacyUsers = await prisma.user.findMany({
    where: { isDeleted: true },
    select: { id: true },
  });
  const userIds = legacyUsers.map((user) => user.id);

  if (userIds.length === 0) {
    console.log(`No soft-deleted accounts found in ${databaseTarget}.`);
    process.exitCode = 0;
  } else {
    const ownedPostIds = new Set();
    const affectedCommentIds = new Set();

    for (const userId of userIds) {
      const data = await collectAccountDeletionData(prisma, userId);
      data.ownedPostIds.forEach((id) => ownedPostIds.add(id));
      data.affectedComments.forEach((comment) => affectedCommentIds.add(comment.id));
    }

    const postIds = [...ownedPostIds];
    const commentIds = [...affectedCommentIds];
    const reportTargets = [];
    if (postIds.length > 0) {
      reportTargets.push({ targetType: "POST", targetId: { in: postIds } });
    }
    if (commentIds.length > 0) {
      reportTargets.push({ targetType: "COMMENT", targetId: { in: commentIds } });
    }

    const [
      postCount,
      commentCount,
      voteCount,
      sessionCount,
      recoveryCodeCount,
      followCount,
      blockCount,
      notificationCount,
      reportCount,
    ] = await Promise.all([
      prisma.post.count({ where: { authorId: { in: userIds } } }),
      prisma.comment.count({ where: { id: { in: commentIds } } }),
      prisma.vote.count({
        where: {
          OR: [
            { userId: { in: userIds } },
            ...(postIds.length > 0 ? [{ postId: { in: postIds } }] : []),
          ],
        },
      }),
      prisma.session.count({ where: { userId: { in: userIds } } }),
      prisma.recoveryCode.count({ where: { userId: { in: userIds } } }),
      prisma.follow.count({
        where: {
          OR: [
            { followerId: { in: userIds } },
            { followingId: { in: userIds } },
          ],
        },
      }),
      prisma.block.count({
        where: {
          OR: [
            { blockerId: { in: userIds } },
            { blockedId: { in: userIds } },
          ],
        },
      }),
      prisma.notification.count({
        where: {
          OR: [
            { userId: { in: userIds } },
            { actorId: { in: userIds } },
            ...(postIds.length > 0 ? [{ postId: { in: postIds } }] : []),
            ...(commentIds.length > 0 ? [{ commentId: { in: commentIds } }] : []),
          ],
        },
      }),
      prisma.report.count({
        where: {
          OR: [
            { reporterId: { in: userIds } },
            ...reportTargets,
          ],
        },
      }),
    ]);

    console.log(`Soft-deleted account purge preview for ${databaseTarget}`);
    console.log(JSON.stringify({
      users: userIds.length,
      posts: postCount,
      commentsAndReplies: commentCount,
      votes: voteCount,
      sessions: sessionCount,
      recoveryCodes: recoveryCodeCount,
      follows: followCount,
      blocks: blockCount,
      notifications: notificationCount,
      reports: reportCount,
    }, null, 2));

    if (!execute) {
      console.log("Dry run only. No data was changed.");
    } else {
      if (expectedTarget !== databaseTarget || !process.argv.includes(expectedConfirmation)) {
        throw new Error(
          `Refusing deletion. Re-run with --target=${databaseTarget} and ${expectedConfirmation}.`
        );
      }

      for (const userId of userIds) {
        await prisma.$transaction(
          (tx) => permanentlyDeleteUser(tx, userId),
          { timeout: 60000 }
        );
      }

      console.log(`Permanently deleted ${userIds.length} soft-deleted accounts.`);
    }
  }
} finally {
  await prisma.$disconnect();
}
