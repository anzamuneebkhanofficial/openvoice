"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LuArrowLeft as ArrowLeft,
  LuFlag as Flag,
  LuPencil as Pencil,
  LuShare2 as Share2,
  LuTrash2 as Trash2,
} from "react-icons/lu";
import { toast } from "sonner";
import { commentsApi, postsApi } from "@/lib/api";
import { formatDisplayDate } from "@/lib/formatters";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUIStore } from "@/stores/useUIStore";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { PostCardSkeleton } from "@/components/ui/Skeleton";
import VoteBar from "@/components/opinions/VoteBar";
import VoteControls from "@/components/opinions/VoteControls";
import CommentThread from "@/components/comments/CommentThread";

function PostDetailClient({ params }) {
  const { postId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mounted, setMounted] = useState(false);

  const deletePostMutation = useMutation({
    mutationFn: (id) => postsApi.remove(id),
    onSuccess: () => {
      toast.success("Opinion deleted.");
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      router.push("/home");
    },
    onError: (err) => toast.error(err.message || "Could not delete opinion."),
  });

  const currentUserId = useAuthStore((s) => s.currentUserId);
  const openOverlay = useUIStore((s) => s.openOverlay);

  useEffect(() => {
    setMounted(true);
  }, []);

  const {
    data: post,
    isLoading,
    refetch: refetchPost,
  } = useQuery({
    queryKey: ["post", postId],
    queryFn: () => postsApi.getById(postId),
  });

  const { data: comments = [], refetch: refetchComments } = useQuery({
    queryKey: ["comments", postId],
    queryFn: () => commentsApi.listByPost(postId),
    enabled: Boolean(post),
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto w-full px-space-4 md:px-space-6 py-space-8">
        <PostCardSkeleton />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto w-full px-space-4 md:px-space-6 py-space-8">
        <EmptyState
          title="Opinion not found"
          description="This opinion may have been deleted or the URL may be incorrect."
          action={
            <Link
              href="/explore"
              className="inline-flex items-center justify-center h-10 px-space-5 rounded-md bg-brand-primary text-on-brand-primary font-label text-label-md"
            >
              Back to Explore
            </Link>
          }
        />
      </div>
    );
  }

  const isOwner = Boolean(currentUserId && post.author?.id === currentUserId);

  const handleDelete = () => {
    openOverlay("confirm", {
      title: "Delete opinion?",
      description:
        "This permanently removes your opinion and its comments from public feeds.",
      confirmLabel: "Delete Opinion",
      destructive: true,
      onConfirm: () => deletePostMutation.mutateAsync(post.id),
    });
  };

  return (
    <div className="max-w-3xl mx-auto w-full px-space-4 md:px-space-6 py-space-8 flex flex-col gap-space-6">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-space-1.5 self-start font-label text-label-lg text-text-secondary hover:text-text-primary cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
        <span>Back</span>
      </button>

      {/* Main Opinion Card */}
      <article className="bg-surface border border-border rounded-xl p-space-6 md:p-space-8 flex flex-col gap-space-5">
        <header className="flex flex-wrap items-center justify-between gap-space-3">
          <div className="flex items-center gap-space-3">
            <Link href={`/u/${post.author.username}`}>
              <Avatar
                username={post.author.username}
                displayName={post.author.displayName}
                seed={post.author.avatarSeed}
                size="md"
              />
            </Link>
            <div>
              <Link
                href={`/u/${post.author.username}`}
                className="font-label text-label-lg text-text-primary hover:underline"
              >
                @{post.author.username}
              </Link>
              <p
                className="font-label text-label-sm text-text-secondary"
                suppressHydrationWarning
              >
                {mounted ? formatDisplayDate(post.createdAt) : "Recent"} ·{" "}
                {post.category.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-space-2">
            <Link href={`/categories/${post.category.slug}`}>
              <Badge variant="neutral">{post.category.name}</Badge>
            </Link>
            {isOwner ? (
              <>
                <Link
                  href={`/compose?edit=${post.id}`}
                  aria-label="Edit opinion"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-sm text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
                >
                  <Pencil className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  aria-label="Delete opinion"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-sm text-danger hover:bg-danger-surface cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openOverlay("report", { targetType: "POST", targetId: post.id })
                }
                aria-label="Report opinion"
                className="w-9 h-9 inline-flex items-center justify-center rounded-sm text-text-secondary hover:bg-surface-secondary hover:text-text-primary cursor-pointer"
              >
                <Flag className="w-4 h-4" />
              </button>
            )}
          </div>
        </header>

        <div className="flex flex-col gap-space-3">
          <h1 className="font-headline text-headline-md text-text-primary text-balance">
            {post.title}
          </h1>
          <div className="flex flex-col gap-space-3">
            {post.content.split(/\n\n+/).map((para, idx) => (
              <p
                key={idx}
                className="font-body text-body-lg text-text-primary max-w-prose"
              >
                {para}
              </p>
            ))}
          </div>
        </div>

        <section
          aria-label="Voting results"
          className="bg-background border border-border rounded-lg p-space-5 flex flex-col gap-space-4"
        >
          <VoteBar
            agreeCount={post.agreeCount}
            disagreeCount={post.disagreeCount}
            showCounts
            height="h-3"
          />

          <div className="flex flex-wrap items-center justify-between gap-space-3 pt-space-3 border-t border-border">
            <div className="flex flex-wrap items-center gap-space-3">
              <VoteControls
                post={post}
                size="md"
                onVoted={() => refetchPost()}
              />
              <span className="font-label text-label-sm text-text-secondary">
                {post.userVote
                  ? `Your vote: ${post.userVote === "AGREE" ? "Agree" : "Disagree"}`
                  : "Click to vote (click again to remove)"}
              </span>
            </div>

            <Button
              variant="secondary"
              size="md"
              onClick={() => openOverlay("share", { postId: post.id })}
            >
              <Share2 className="w-4 h-4" strokeWidth={1.75} />
              <span>Share</span>
            </Button>
          </div>
        </section>
      </article>

      {/* Comments */}
      <CommentThread
        postId={post.id}
        postAuthorId={post.author.id}
        comments={comments}
        onChanged={() => {
          refetchComments();
          refetchPost();
        }}
      />
    </div>
  );
}

export default function PostDetailPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto w-full px-space-4 md:px-space-6 py-space-8">
          <PostCardSkeleton />
        </div>
      }
    >
      <PostDetailClient params={params} />
    </Suspense>
  );
}
