"use client";

import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { LuCircleCheck as CheckCircle2 } from "react-icons/lu";
import { postsApi } from "@/lib/api";
import OpinionCard from "@/components/opinions/OpinionCard";
import { FeedSkeleton } from "@/components/ui/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

/**
 * Infinite-scrolling opinion feed backed by TanStack React Query + Express cursor pagination.
 */
export default function InfiniteOpinionFeed({
  scope = "explore",
  sort = "latest",
  category = "",
  limit = 5,
  emptyTitle = "No opinions yet",
  emptyDescription = "Check back soon or explore another category.",
  emptyAction = null,
}) {
  const sentinelRef = useRef(null);

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["feed", scope, sort, category],
    queryFn: ({ pageParam = "" }) =>
      postsApi.list({ cursor: pageParam, limit, sort, category, scope }),
    initialPageParam: "",
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.nextCursor : undefined,
  });

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchNextPage();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) return <FeedSkeleton count={3} />;

  if (isError) {
    return (
      <EmptyState
        title="Could not load opinions"
        description={error?.message || "Please try again in a moment."}
        action={
          <button
            type="button"
            onClick={() => refetch()}
            className="h-10 px-space-4 rounded-md bg-brand-primary text-on-brand-primary font-label text-label-md cursor-pointer"
          >
            Try again
          </button>
        }
      />
    );
  }

  const items = data?.pages.flatMap((p) => p.items) || [];

  if (items.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="flex flex-col gap-space-4">
      {items.map((post) => (
        <OpinionCard
          key={post.id}
          post={post}
          onMutated={() => refetch()}
        />
      ))}

      <div ref={sentinelRef} className="h-4" aria-hidden="true" />

      {isFetchingNextPage && <LoadingSpinner label="Loading…" />}

      {!hasNextPage && (
        <div className="py-space-6 flex items-center justify-center gap-space-2 text-text-secondary font-label text-label-sm">
          <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          <span>You’re all caught up</span>
        </div>
      )}
    </div>
  );
}
