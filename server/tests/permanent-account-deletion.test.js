import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { hashPassword } from "../src/lib/crypto.js";
import { deleteAccountPermanently } from "../src/lib/permanentAccountDeletion.js";

const testDatabaseUrl = process.env.OPENVOICE_TEST_DATABASE_URL;
if (!testDatabaseUrl) {
  throw new Error("Set OPENVOICE_TEST_DATABASE_URL to a dedicated test database.");
}
if (process.env.DATABASE_URL && process.env.DATABASE_URL !== testDatabaseUrl) {
  throw new Error("DATABASE_URL and OPENVOICE_TEST_DATABASE_URL must match for this test.");
}
process.env.DATABASE_URL = testDatabaseUrl;
process.env.NODE_ENV = "test";

const { prisma } = await import("../src/lib/prisma.js");

test("permanent deletion removes linked data, retains unrelated data, and verifies password", async () => {
  const suffix = randomUUID().replace(/-/g, "").slice(0, 10);
  const usernameA = `del_${suffix}_a`;
  const usernameB = `del_${suffix}_b`;
  const usernameRecreated = usernameA;
  const categorySlug = `test-${suffix}`;
  const password = "test-password-123";
  const passwordHash = await hashPassword(password);
  let userA;
  let userB;
  let category;

  try {
    userA = await prisma.user.create({
      data: { username: usernameA, passwordHash, avatarSeed: usernameA },
    });
    userB = await prisma.user.create({
      data: { username: usernameB, passwordHash, avatarSeed: usernameB },
    });
    category = await prisma.category.create({
      data: {
        name: `Test ${suffix}`,
        slug: categorySlug,
        description: "Isolated account deletion test category",
      },
    });

    const postA = await prisma.post.create({
      data: {
        authorId: userA.id,
        categoryId: category.id,
        title: `A's test opinion ${suffix}`,
        content: "A test opinion used to verify cascading account deletion.",
      },
    });
    const postB = await prisma.post.create({
      data: {
        authorId: userB.id,
        categoryId: category.id,
        title: `B's test opinion ${suffix}`,
        content: "B's unrelated opinion must remain after A is deleted.",
      },
    });

    const commentOnA = await prisma.comment.create({
      data: { postId: postA.id, authorId: userB.id, content: "B comments on A." },
    });
    await prisma.comment.create({
      data: { postId: postA.id, authorId: userA.id, parentId: commentOnA.id, content: "A replies." },
    });

    const commentByA = await prisma.comment.create({
      data: { postId: postB.id, authorId: userA.id, content: "A comments on B." },
    });
    const replyByB = await prisma.comment.create({
      data: { postId: postB.id, authorId: userB.id, parentId: commentByA.id, content: "B replies to A." },
    });
    const nestedReplyByB = await prisma.comment.create({
      data: { postId: postB.id, authorId: userB.id, parentId: replyByB.id, content: "B replies again." },
    });
    const unrelatedComment = await prisma.comment.create({
      data: { postId: postB.id, authorId: userB.id, content: "B's unrelated comment." },
    });

    await prisma.vote.createMany({
      data: [
        { postId: postA.id, userId: userB.id, value: "AGREE" },
        { postId: postB.id, userId: userA.id, value: "DISAGREE" },
        { postId: postB.id, userId: userB.id, value: "AGREE" },
      ],
    });
    await prisma.post.update({
      where: { id: postA.id },
      data: { agreeCount: 1, commentCount: 2 },
    });
    await prisma.post.update({
      where: { id: postB.id },
      data: { agreeCount: 1, disagreeCount: 1, commentCount: 4 },
    });

    await prisma.follow.createMany({
      data: [
        { followerId: userA.id, followingId: userB.id },
        { followerId: userB.id, followingId: userA.id },
      ],
    });
    await prisma.block.createMany({
      data: [
        { blockerId: userA.id, blockedId: userB.id },
        { blockerId: userB.id, blockedId: userA.id },
      ],
    });
    await prisma.session.create({
      data: {
        userId: userA.id,
        sessionTokenHash: `test-session-${suffix}`,
        expiresAt: new Date(Date.now() + 86400000),
      },
    });
    await prisma.recoveryCode.create({
      data: { userId: userA.id, codeHash: `test-recovery-${suffix}` },
    });
    await prisma.notification.createMany({
      data: [
        { userId: userB.id, actorId: userA.id, type: "COMMENT", message: "A acted." },
        { userId: userA.id, actorId: userB.id, type: "SECURITY", message: "A received." },
        { userId: userB.id, actorId: userB.id, postId: postB.id, type: "COMMENT", message: "B's unrelated notification." },
      ],
    });
    await prisma.report.createMany({
      data: [
        { reporterId: userA.id, targetType: "POST", targetId: postB.id, reason: "Test report by A" },
        { reporterId: userB.id, targetType: "POST", targetId: postA.id, reason: "Report on A's post" },
        { reporterId: userB.id, targetType: "COMMENT", targetId: commentByA.id, reason: "Report on A's comment" },
        { reporterId: userB.id, targetType: "COMMENT", targetId: nestedReplyByB.id, reason: "Report on reply under A's comment" },
        { reporterId: userB.id, targetType: "POST", targetId: postB.id, reason: "B's unrelated report" },
      ],
    });

    await assert.rejects(
      prisma.$transaction((tx) =>
        deleteAccountPermanently(tx, userA.id, "wrong-password")
      ),
      (error) => error.code === "INVALID_PASSWORD"
    );
    assert.ok(await prisma.user.findUnique({ where: { id: userA.id } }));
    assert.ok(await prisma.post.findUnique({ where: { id: postA.id } }));
    assert.ok(await prisma.comment.findUnique({ where: { id: commentByA.id } }));

    await prisma.$transaction((tx) =>
      deleteAccountPermanently(tx, userA.id, password)
    );

    assert.equal(await prisma.user.findUnique({ where: { id: userA.id } }), null);
    assert.equal(await prisma.session.count({ where: { userId: userA.id } }), 0);
    assert.equal(await prisma.recoveryCode.count({ where: { userId: userA.id } }), 0);
    assert.equal(await prisma.post.count({ where: { authorId: userA.id } }), 0);
    assert.equal(await prisma.vote.count({ where: { postId: postA.id } }), 0);
    assert.equal(await prisma.comment.count({ where: { authorId: userA.id } }), 0);
    assert.equal(await prisma.comment.count({ where: { id: { in: [commentOnA.id, commentByA.id, replyByB.id, nestedReplyByB.id] } } }), 0);
    assert.equal(await prisma.vote.count({ where: { userId: userA.id } }), 0);
    assert.equal(await prisma.follow.count({ where: { OR: [{ followerId: userA.id }, { followingId: userA.id }] } }), 0);
    assert.equal(await prisma.block.count({ where: { OR: [{ blockerId: userA.id }, { blockedId: userA.id }] } }), 0);
    assert.equal(await prisma.notification.count({ where: { OR: [{ userId: userA.id }, { actorId: userA.id }] } }), 0);
    assert.equal(await prisma.notification.count({ where: { postId: postA.id } }), 0);
    assert.equal(await prisma.report.count({
      where: {
        OR: [
          { reporterId: userA.id },
          { targetType: "POST", targetId: postA.id },
          { targetType: "COMMENT", targetId: { in: [commentOnA.id, commentByA.id, replyByB.id, nestedReplyByB.id] } },
        ],
      },
    }), 0);

    const remainingPost = await prisma.post.findUnique({ where: { id: postB.id } });
    assert.ok(remainingPost);
    assert.ok(await prisma.user.findUnique({ where: { id: userB.id } }));
    assert.equal(remainingPost.agreeCount, 1);
    assert.equal(remainingPost.disagreeCount, 0);
    assert.equal(remainingPost.commentCount, 1);
    assert.ok(await prisma.comment.findUnique({ where: { id: unrelatedComment.id } }));
    assert.equal(await prisma.vote.count({ where: { postId: postB.id, userId: userB.id } }), 1);
    assert.equal(await prisma.report.count({ where: { reporterId: userB.id, targetId: postB.id } }), 1);
    assert.equal(await prisma.notification.count({ where: { userId: userB.id, actorId: userB.id, postId: postB.id } }), 1);

    const recreatedUser = await prisma.user.create({
      data: {
        username: usernameRecreated,
        passwordHash,
        avatarSeed: usernameRecreated,
      },
    });
    assert.equal(await prisma.post.count({ where: { authorId: recreatedUser.id } }), 0);
    assert.equal(await prisma.comment.count({ where: { authorId: recreatedUser.id } }), 0);
    assert.equal(await prisma.vote.count({ where: { userId: recreatedUser.id } }), 0);
    await prisma.user.delete({ where: { id: recreatedUser.id } });
  } finally {
    if (userA) {
      await prisma.user.deleteMany({ where: { id: userA.id } });
    }
    if (userB) {
      await prisma.user.deleteMany({ where: { id: userB.id } });
    }
    if (category) {
      await prisma.category.deleteMany({ where: { id: category.id } });
    }
  }
});

test.after(async () => {
  await prisma.$disconnect();
});
