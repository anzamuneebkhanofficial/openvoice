"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LuFlag as Flag,
  LuPencil as Pencil,
  LuTrash2 as Trash2,
} from "react-icons/lu";
import { toast } from "sonner";
import { commentsApi } from "@/lib/api";
import { formatRelativeTime } from "@/lib/formatters";
import { validationRules } from "@/lib/validators";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUIStore } from "@/stores/useUIStore";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";

function CommentItem({
  comment,
  commentsByParent,
  postId,
  postAuthorId,
  onChanged,
  depth = 0,
}) {
  const queryClient = useQueryClient();
  const [showReplies, setShowReplies] = useState(true);
  const [replyOpen, setReplyOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const replies = commentsByParent.get(comment.id) || [];

  const currentUserId = useAuthStore((s) => s.currentUserId);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openOverlay = useUIStore((s) => s.openOverlay);

  const isOwner = Boolean(currentUserId && comment.author?.id === currentUserId);
  const canModerate = Boolean(currentUserId && postAuthorId === currentUserId);
  const canDelete = isOwner || canModerate;

  const {
    register: registerReply,
    handleSubmit: handleReplySubmit,
    reset: resetReply,
    formState: { errors: replyErrors, isSubmitting: isReplySubmitting },
  } = useForm({ defaultValues: { content: "" } });

  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { errors: editErrors, isSubmitting: isEditSubmitting },
  } = useForm({ defaultValues: { content: comment.content } });

  const replyMutation = useMutation({
    mutationFn: (content) =>
      commentsApi.create({ postId, parentId: comment.id, content }),
    onSuccess: (created) => {
      resetReply();
      setReplyOpen(false);
      setShowReplies(true);
      queryClient.setQueryData(
        ["comments", String(postId)],
        (current = []) =>
          current.some((existing) => existing.id === created.id)
            ? current
            : [...current, created]
      );
      toast.success("Reply posted.");
      queryClient.invalidateQueries({ queryKey: ["comments", String(postId)] });
      queryClient.invalidateQueries({ queryKey: ["post", String(postId)] });
      onChanged();
    },
    onError: (err) => toast.error(err.message || "Could not post reply."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => commentsApi.remove(id),
    onSuccess: () => {
      toast.success("Comment deleted.");
      queryClient.invalidateQueries({ queryKey: ["comments", String(postId)] });
      queryClient.invalidateQueries({ queryKey: ["post", String(postId)] });
      onChanged();
    },
    onError: (err) => toast.error(err.message || "Could not delete comment."),
  });

  const editMutation = useMutation({
    mutationFn: (content) => commentsApi.update(comment.id, content),
    onSuccess: (updated) => {
      resetEdit({ content: updated.content });
      setEditOpen(false);
      queryClient.setQueryData(
        ["comments", String(postId)],
        (current) =>
          current
            ? current.map((item) => (item.id === updated.id ? updated : item))
            : current
      );
      toast.success("Comment updated.");
      queryClient.invalidateQueries({ queryKey: ["comments", String(postId)] });
      onChanged();
    },
    onError: (err) => toast.error(err.message || "Could not update comment."),
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const submitReply = async (values) => {
    if (!isAuthenticated) {
      openOverlay("authGate", { returnTo: `/posts/${postId}` });
      return;
    }
    await replyMutation.mutateAsync(values.content.trim());
  };

  const submitEdit = async (values) => {
    await editMutation.mutateAsync(values.content.trim());
  };

  const handleDelete = (id) => {
    openOverlay("confirm", {
      title: "Delete comment?",
      description:
        "This removes the comment and all replies beneath it from the public discussion.",
      confirmLabel: "Delete Comment",
      destructive: true,
      onConfirm: () => deleteMutation.mutateAsync(id),
    });
  };

  return (
    <article className="flex flex-col gap-space-3 pt-space-5 first:pt-0 border-t border-border first:border-t-0">
      <div className="flex items-center justify-between gap-space-3">
        <div className="flex items-center gap-space-2 min-w-0">
          <Link href={`/u/${comment.author.username}`}>
            <Avatar
              username={comment.author.username}
              displayName={comment.author.displayName}
              seed={comment.author.avatarSeed}
              size="xs"
            />
          </Link>
          <Link
            href={`/u/${comment.author.username}`}
            className="font-label text-label-md text-text-primary hover:underline truncate"
          >
            @{comment.author.username}
          </Link>
          <span
            className="font-label text-label-sm text-text-secondary shrink-0"
            suppressHydrationWarning
          >
            · {mounted ? formatRelativeTime(comment.createdAt) : "Recent"}
          </span>
        </div>

        <div className="flex items-center gap-space-2 shrink-0">
          {isOwner && (
            <button
              type="button"
              onClick={() => {
                if (!editOpen) resetEdit({ content: comment.content });
                setEditOpen((open) => !open);
              }}
              aria-label={editOpen ? "Cancel editing comment" : "Edit comment"}
              className="inline-flex items-center gap-1 font-label text-label-sm text-text-secondary hover:text-text-primary cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{editOpen ? "Cancel" : "Edit"}</span>
            </button>
          )}
          {canDelete ? (
            <button
              type="button"
              onClick={() => handleDelete(comment.id)}
              aria-label={isOwner ? "Delete comment" : "Remove comment"}
              className="inline-flex items-center gap-1 font-label text-label-sm text-text-secondary hover:text-danger cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isOwner ? "Delete" : "Remove"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                openOverlay("report", {
                  targetType: "COMMENT",
                  targetId: comment.id,
                })
              }
              className="inline-flex items-center gap-1 font-label text-label-sm text-text-secondary hover:text-text-primary cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report</span>
            </button>
          )}
        </div>
      </div>

      {editOpen ? (
        <form
          onSubmit={handleEditSubmit(submitEdit)}
          noValidate
          className="flex flex-col gap-space-2"
        >
          <label htmlFor={`edit-comment-${comment.id}`} className="sr-only">
            Edit comment
          </label>
          <textarea
            id={`edit-comment-${comment.id}`}
            rows={3}
            aria-invalid={Boolean(editErrors.content)}
            className={`w-full p-space-3 rounded-md bg-background border text-body-md text-text-primary outline-none ${
              editErrors.content
                ? "border-danger"
                : "border-border focus:border-brand-primary"
            }`}
            {...registerEdit("content", validationRules.commentContent)}
          />
          {editErrors.content && (
            <span className="font-label text-label-sm text-danger">
              {editErrors.content.message}
            </span>
          )}
          <div className="flex gap-space-2">
            <Button
              type="submit"
              size="sm"
              disabled={isEditSubmitting || editMutation.isPending}
            >
              {editMutation.isPending ? "Saving…" : "Save"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                resetEdit({ content: comment.content });
                setEditOpen(false);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <p className="font-body text-body-md text-text-primary max-w-prose">
          {comment.content}
        </p>
      )}

      <div className="flex items-center gap-space-4">
        {replies.length > 0 && (
          <button
            type="button"
            onClick={() => setShowReplies((v) => !v)}
            className="font-label text-label-sm text-text-secondary hover:text-text-primary cursor-pointer"
          >
            {showReplies ? "Hide" : "Show"} replies ({replies.length})
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            if (!isAuthenticated) {
              openOverlay("authGate", { returnTo: `/posts/${postId}` });
              return;
            }
            setReplyOpen((v) => !v);
          }}
          className="font-label text-label-sm text-text-primary hover:underline cursor-pointer"
        >
          Reply
        </button>
      </div>

      {replyOpen && (
        <form
          onSubmit={handleReplySubmit(submitReply)}
          noValidate
          className="pl-space-5 border-l-2 border-border flex flex-col gap-space-2"
        >
          <p className="font-label text-label-sm text-text-secondary">
            Replying to {comment.author.displayName || `@${comment.author.username}`}
          </p>
          <div className="flex flex-col sm:flex-row gap-space-2">
            <input
              type="text"
              placeholder="Write a reply…"
              aria-label={`Reply to @${comment.author.username}`}
              aria-invalid={Boolean(replyErrors.content)}
              className={`flex-1 h-9 px-space-3 rounded-sm bg-background border text-body-sm text-text-primary outline-none ${
                replyErrors.content
                  ? "border-danger"
                  : "border-border focus:border-brand-primary"
              }`}
              {...registerReply("content", validationRules.commentContent)}
            />
            <div className="flex gap-space-2">
              <Button
                type="submit"
                size="sm"
                disabled={isReplySubmitting || replyMutation.isPending}
              >
                {replyMutation.isPending ? "Posting…" : "Reply"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  resetReply();
                  setReplyOpen(false);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
          {replyErrors.content && (
            <span className="font-label text-label-sm text-danger">
              {replyErrors.content.message}
            </span>
          )}
        </form>
      )}

      {showReplies && replies.length > 0 && (
        <div
          className="border-l-2 border-border flex flex-col gap-space-4 mt-space-1"
          style={{ paddingInlineStart: depth < 4 ? "1.25rem" : undefined }}
        >
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              commentsByParent={commentsByParent}
              postId={postId}
              postAuthorId={postAuthorId}
              onChanged={onChanged}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </article>
  );
}

export default function CommentThread({
  postId,
  postAuthorId,
  comments = [],
  onChanged,
}) {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openOverlay = useUIStore((s) => s.openOverlay);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { content: "" } });

  const createCommentMutation = useMutation({
    mutationFn: (content) => commentsApi.create({ postId, content }),
    onSuccess: () => {
      reset();
      toast.success("Comment posted.");
      queryClient.invalidateQueries({ queryKey: ["comments", String(postId)] });
      queryClient.invalidateQueries({ queryKey: ["post", String(postId)] });
      onChanged();
    },
    onError: (err) => toast.error(err.message || "Could not post comment."),
  });

  const onSubmit = async (values) => {
    if (!isAuthenticated) {
      openOverlay("authGate", {
        returnTo: `/posts/${postId}`,
        message: "Sign in or create a pseudonymous account to join the discussion.",
      });
      return;
    }
    await createCommentMutation.mutateAsync(values.content.trim());
  };

  const commentsByParent = new Map();
  for (const comment of comments) {
    const siblings = commentsByParent.get(comment.parentId) || [];
    siblings.push(comment);
    commentsByParent.set(comment.parentId, siblings);
  }
  const topLevel = commentsByParent.get(null) || [];

  return (
    <section className="bg-surface border border-border rounded-xl p-space-6 flex flex-col gap-space-5">
      <h2 className="font-title text-title-md text-text-primary tabular-nums">
        Public Discussion ({comments.length}{" "}
        {comments.length === 1 ? "comment" : "comments"})
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-space-3" noValidate>
        <label htmlFor="new-comment" className="font-label text-label-md text-text-secondary">
          {isAuthenticated ? "Add a comment" : "Sign in to comment"}
        </label>
        <textarea
          id="new-comment"
          rows={3}
          placeholder="Write a comment…"
          onClick={() => {
            if (!isAuthenticated) {
              openOverlay("authGate", { returnTo: `/posts/${postId}` });
            }
          }}
          className={`w-full p-space-3 rounded-md bg-background border text-body-md text-text-primary outline-none ${
            errors.content ? "border-danger" : "border-border focus:border-brand-primary"
          }`}
          {...register("content", validationRules.commentContent)}
        />
        {errors.content && (
          <span className="font-label text-label-sm text-danger">
            {errors.content.message}
          </span>
        )}
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSubmitting || createCommentMutation.isPending}
          >
            {isSubmitting || createCommentMutation.isPending ? "Posting…" : "Post comment"}
          </Button>
        </div>
      </form>

      <div className="flex flex-col pt-space-4 border-t border-border">
        {topLevel.length === 0 ? (
          <p className="font-body text-body-sm text-text-secondary py-space-4 text-center">
            No comments yet. Start the discussion above.
          </p>
        ) : (
          topLevel.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              commentsByParent={commentsByParent}
              postId={postId}
              postAuthorId={postAuthorId}
              onChanged={onChanged}
            />
          ))
        )}
      </div>
    </section>
  );
}
