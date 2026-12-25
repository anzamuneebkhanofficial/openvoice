export function PostCardSkeleton() {
  return (
    <div
      className="bg-surface border border-border rounded-lg p-space-6 flex flex-col gap-space-4 animate-pulse"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between gap-space-3">
        <div className="flex items-center gap-space-3">
          <div className="w-10 h-10 rounded-full bg-surface-secondary" />
          <div className="flex flex-col gap-space-1">
            <div className="h-3.5 w-28 rounded-sm bg-surface-secondary" />
            <div className="h-3 w-16 rounded-sm bg-surface-secondary" />
          </div>
        </div>
        <div className="h-6 w-24 rounded-full bg-surface-secondary" />
      </div>
      <div className="flex flex-col gap-space-2">
        <div className="h-5 w-4/5 rounded-sm bg-surface-secondary" />
        <div className="h-4 w-full rounded-sm bg-surface-secondary" />
        <div className="h-4 w-3/4 rounded-sm bg-surface-secondary" />
      </div>
      <div className="h-2.5 w-full rounded-full bg-surface-secondary" />
      <div className="flex items-center justify-between pt-space-2 border-t border-border">
        <div className="flex gap-space-2">
          <div className="h-9 w-24 rounded-sm bg-surface-secondary" />
          <div className="h-9 w-24 rounded-sm bg-surface-secondary" />
        </div>
        <div className="h-4 w-24 rounded-sm bg-surface-secondary" />
      </div>
    </div>
  );
}

export function FeedSkeleton({ count = 3 }) {
  return (
    <div className="flex flex-col gap-space-4" aria-label="Loading opinions">
      {Array.from({ length: count }).map((_, i) => (
        <PostCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="bg-surface border border-border rounded-xl p-space-6 animate-pulse flex flex-col gap-space-4">
      <div className="flex items-center gap-space-4">
        <div className="w-16 h-16 rounded-full bg-surface-secondary" />
        <div className="flex flex-col gap-space-2 flex-1">
          <div className="h-5 w-40 rounded-sm bg-surface-secondary" />
          <div className="h-3.5 w-24 rounded-sm bg-surface-secondary" />
        </div>
      </div>
      <div className="h-4 w-3/4 rounded-sm bg-surface-secondary" />
    </div>
  );
}
