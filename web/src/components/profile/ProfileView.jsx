"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LuPencil as Pencil, LuShieldBan as ShieldBan } from "react-icons/lu";
import { toast } from "sonner";
import { usersApi } from "@/lib/api";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUIStore } from "@/stores/useUIStore";
import { formatCount } from "@/lib/formatters";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Tabs from "@/components/ui/Tabs";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import { FeedSkeleton, ProfileSkeleton } from "@/components/ui/Skeleton";
import OpinionCard from "@/components/opinions/OpinionCard";

/**
 * Shared profile view backed by live Express API with numeric pagination.
 */
export default function ProfileView({ username }) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const [sort, setSort] = useState("latest");
  const [page, setPage] = useState(1);

  const followMutation = useMutation({
    mutationFn: (targetUsername) => usersApi.follow(targetUsername),
    onSuccess: (res, targetUsername) => {
      if (res?.status === "PENDING") toast.success("Follow request sent.");
      else toast.success(`Following @${targetUsername}.`);
      queryClient.invalidateQueries({ queryKey: ["profile", targetUsername] });
      queryClient.invalidateQueries({ queryKey: ["feed", "following"] });
    },
    onError: (err) => toast.error(err.message || "Could not update follow status."),
  });

  const unfollowMutation = useMutation({
    mutationFn: (targetUsername) => usersApi.unfollow(targetUsername),
    onSuccess: (_, targetUsername) => {
      toast(`Unfollowed @${targetUsername}.`);
      queryClient.invalidateQueries({ queryKey: ["profile", targetUsername] });
      queryClient.invalidateQueries({ queryKey: ["feed", "following"] });
    },
    onError: (err) => toast.error(err.message || "Could not unfollow."),
  });

  const blockMutation = useMutation({
    mutationFn: (targetUsername) => usersApi.block(targetUsername),
    onSuccess: (_, targetUsername) => {
      toast.success(`Blocked @${targetUsername}.`);
      queryClient.invalidateQueries({ queryKey: ["profile", targetUsername] });
      queryClient.invalidateQueries({ queryKey: ["blocks"] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
    onError: (err) => toast.error(err.message || "Could not block account."),
  });

  const unblockMutation = useMutation({
    mutationFn: (targetUsername) => usersApi.unblock(targetUsername),
    onSuccess: (_, targetUsername) => {
      toast.success(`Unblocked @${targetUsername}.`);
      queryClient.invalidateQueries({ queryKey: ["profile", targetUsername] });
      queryClient.invalidateQueries({ queryKey: ["blocks"] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
    onError: (err) => toast.error(err.message || "Could not unblock account."),
  });

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openOverlay = useUIStore((s) => s.openOverlay);

  const { data: profile, isLoading: profileLoading, refetch: refetchProfile } =
    useQuery({
      queryKey: ["profile", username],
      queryFn: () => usersApi.getProfile(username),
      enabled: Boolean(username),
    });

  const { data: postPage, isLoading: postsLoading, refetch: refetchPosts } =
    useQuery({
      queryKey: ["profile-posts", username, page, sort],
      queryFn: () => usersApi.listPosts({ username, page, limit: 5, sort }),
      enabled: Boolean(profile && !profile.isBlocked),
    });

  if (profileLoading) {
    return (
      <div className="flex flex-col gap-space-6">
        <ProfileSkeleton />
        <FeedSkeleton count={2} />
      </div>
    );
  }

  if (!profile) {
    return (
      <EmptyState
        title="Profile not found"
        description="This pseudonymous account does not exist or may have been deleted."
        action={
          <Link
            href="/explore"
            className="inline-flex items-center justify-center h-10 px-space-5 rounded-md bg-brand-primary text-on-brand-primary font-label text-label-md"
          >
            Browse Explore
          </Link>
        }
      />
    );
  }

  const handleFollow = async () => {
    if (!isAuthenticated) {
      openOverlay("authGate", {
        returnTo: pathname || `/u/${username}`,
        message: "Sign in or create a pseudonymous account to follow contributors.",
      });
      return;
    }

    if (profile.followStatus) {
      openOverlay("confirm", {
        title: `Unfollow @${profile.username}?`,
        confirmLabel: "Unfollow",
        onConfirm: () => unfollowMutation.mutateAsync(profile.username),
      });
      return;
    }

    await followMutation.mutateAsync(profile.username);
  };

  const handleBlockToggle = async () => {
    if (!isAuthenticated) {
      openOverlay("authGate", { returnTo: pathname || `/u/${username}` });
      return;
    }
    if (profile.isBlocked) {
      await unblockMutation.mutateAsync(profile.username);
      return;
    }
    openOverlay("confirm", {
      title: `Block @${profile.username}?`,
      description: "Their opinions will be hidden from your feeds.",
      confirmLabel: "Block Account",
      destructive: true,
      onConfirm: () => blockMutation.mutateAsync(profile.username),
    });
  };

  return (
    <div className="flex flex-col gap-space-6">
      <section className="bg-surface border border-border rounded-xl p-space-6 flex flex-col gap-space-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-space-4">
          <div className="flex items-start gap-space-4 min-w-0">
            <Avatar
              username={profile.username}
              displayName={profile.displayName}
              seed={profile.avatarSeed}
              size="xl"
            />
            <div className="min-w-0 flex flex-col gap-space-1">
              <div className="flex flex-wrap items-center gap-space-2">
                <h1 className="font-headline text-headline-md text-text-primary truncate">
                  {profile.displayName || `@${profile.username}`}
                </h1>
                {profile.followApprovalRequired && (
                  <Badge variant="muted">Follow approval</Badge>
                )}
              </div>
              <p className="font-label text-label-md text-text-secondary">
                @{profile.username}
              </p>
              {profile.bio && (
                <p className="font-body text-body-md text-text-primary mt-space-1 max-w-prose">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-space-2 shrink-0">
            {profile.isOwnProfile ? (
              <Link
                href="/settings/profile"
                className="inline-flex items-center gap-space-2 h-10 px-space-4 rounded-md border border-border bg-surface hover:bg-surface-secondary font-label text-label-md text-text-primary"
              >
                <Pencil className="w-4 h-4" />
                <span>Edit Profile</span>
              </Link>
            ) : profile.isBlocked ? (
              <Button variant="secondary" onClick={handleBlockToggle}>
                Unblock
              </Button>
            ) : (
              <>
                <Button
                  variant={profile.followStatus ? "secondary" : "primary"}
                  onClick={handleFollow}
                >
                  {profile.followStatus === "FOLLOWING"
                    ? "Following"
                    : profile.followStatus === "PENDING"
                    ? "Request Sent"
                    : profile.followApprovalRequired
                    ? "Request Follow"
                    : "Follow"}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Block @${profile.username}`}
                  title={`Block @${profile.username}`}
                  onClick={handleBlockToggle}
                >
                  <ShieldBan className="w-4 h-4 text-text-secondary" />
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-space-6 pt-space-4 border-t border-border font-label text-label-md tabular-nums">
          <span>
            <strong className="text-text-primary">
              {formatCount(profile.postCount)}
            </strong>{" "}
            <span className="text-text-secondary">opinions</span>
          </span>
          <span>
            <strong className="text-text-primary">
              {formatCount(profile.followerCount)}
            </strong>{" "}
            <span className="text-text-secondary">followers</span>
          </span>
          <span>
            <strong className="text-text-primary">
              {formatCount(profile.followingCount)}
            </strong>{" "}
            <span className="text-text-secondary">following</span>
          </span>
        </div>
      </section>

      {profile.isBlocked ? (
        <EmptyState
          icon={ShieldBan}
          title={`You have blocked @${profile.username}`}
          description="Unblock this account to view their public opinions again."
          action={
            <Button variant="secondary" onClick={handleBlockToggle}>
              Unblock Account
            </Button>
          }
        />
      ) : (
        <section className="flex flex-col gap-space-4">
          <div className="flex items-center justify-between gap-space-3">
            <h2 className="font-title text-title-md text-text-primary">
              Public Opinions
            </h2>
            <Tabs
              ariaLabel="Sort profile posts"
              value={sort}
              onChange={(val) => {
                setSort(val);
                setPage(1);
              }}
              items={[
                { value: "latest", label: "Latest" },
                { value: "trending", label: "Trending" },
              ]}
            />
          </div>

          {postsLoading ? (
            <FeedSkeleton count={2} />
          ) : postPage?.items?.length > 0 ? (
            <>
              <div className="flex flex-col gap-space-4">
                {postPage.items.map((post) => (
                  <OpinionCard
                    key={post.id}
                    post={post}
                    onMutated={() => {
                      refetchPosts();
                      refetchProfile();
                    }}
                  />
                ))}
              </div>
              <Pagination
                page={postPage.page}
                totalPages={postPage.totalPages}
                onPageChange={(nextPage) => setPage(nextPage)}
              />
            </>
          ) : (
            <EmptyState
              title="No public opinions yet"
              description={
                profile.isOwnProfile
                  ? "Publish your first opinion to start a conversation."
                  : `@${profile.username} has not published any opinions yet.`
              }
              action={
                profile.isOwnProfile ? (
                  <Link
                    href="/compose"
                    className="inline-flex items-center justify-center h-10 px-space-5 rounded-md bg-brand-primary text-on-brand-primary font-label text-label-md"
                  >
                    Create opinion
                  </Link>
                ) : null
              }
            />
          )}
        </section>
      )}
    </div>
  );
}
