"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LuFlag as Flag,
  LuMessageSquare as MessageSquare,
  LuEllipsis as MoreHorizontal,
  LuPencil as Pencil,
  LuShare2 as Share2,
  LuShieldBan as ShieldBan,
  LuTrash2 as Trash2,
} from "react-icons/lu";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUIStore } from "@/stores/useUIStore";
import { postsApi, usersApi } from "@/lib/api";
import { formatRelativeTime } from "@/lib/formatters";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import VoteBar from "@/components/opinions/VoteBar";
import VoteControls from "@/components/opinions/VoteControls";

export default function OpinionCard({
  post,
  onMutated,
  featured = false,
  compact = false,
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const menuRef = useRef(null);

  const deletePostMutation = useMutation({
    mutationFn: () => postsApi.remove(post.id),
    onSuccess: () => {
      toast.success("Opinion deleted.");
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["profile-posts"] });
      onMutated?.();
    },
    onError: (err) => toast.error(err.message || "Could not delete opinion."),
  });

  const blockUserMutation = useMutation({
    mutationFn: () => usersApi.block(post.author.username),
    onSuccess: () => {
      toast.success(`Blocked @${post.author.username}.`);
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["blocks"] });
      onMutated?.();
    },
    onError: (err) => toast.error(err.message || "Could not block account."),
  });

  const currentUserId = useAuthStore((s) => s.currentUserId);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openOverlay = useUIStore((s) => s.openOverlay);

  const isOwner = Boolean(currentUserId && post.author?.id === currentUserId);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  const handleDelete = () => {
    setMenuOpen(false);
    openOverlay("confirm", {
      title: "Delete opinion?",
      description:
        "This permanently removes your opinion and its comments from public feeds.",
      confirmLabel: "Delete Opinion",
      destructive: true,
      onConfirm: () => deletePostMutation.mutateAsync(),
    });
  };

  const handleBlock = () => {
    setMenuOpen(false);
    if (!isAuthenticated) {
      openOverlay("authGate", { returnTo: `/posts/${post.id}` });
      return;
    }
    openOverlay("confirm", {
      title: `Block @${post.author.username}?`,
      description:
        "Their opinions will be hidden from your feeds, and any follow relationship will be removed.",
      confirmLabel: "Block Account",
      destructive: true,
      onConfirm: () => blockUserMutation.mutateAsync(),
    });
  };

  const excerpt =
    post.content.length > (compact ? 140 : 240)
      ? `${post.content.slice(0, compact ? 140 : 240).trim()}…`
      : post.content;

  return (
    <article
      className={`bg-surface border border-border flex flex-col gap-space-4 transition-colors ${
        featured ? "rounded-xl p-space-6 md:p-space-8" : "rounded-lg p-space-5 md:p-space-6"
      }`}
    >
      <header className="flex items-start justify-between gap-space-3">
        <div className="flex items-center gap-space-3 min-w-0">
          <Link href={`/u/${post.author.username}`} className="shrink-0">
            <Avatar
              username={post.author.username}
              displayName={post.author.displayName}
              seed={post.author.avatarSeed}
              size={featured ? "md" : "md"}
            />
          </Link>
          <div className="min-w-0">
            <Link
              href={`/u/${post.author.username}`}
              className="font-label text-label-lg text-text-primary hover:underline truncate block"
            >
              @{post.author.username}
            </Link>
            <p
              className="font-label text-label-sm text-text-secondary tabular-nums"
              suppressHydrationWarning
            >
              {mounted ? formatRelativeTime(post.createdAt) : "Recent"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-space-2 shrink-0">
          {featured && <Badge variant="accent">Featured</Badge>}
          <Link href={`/categories/${post.category.slug}`}>
            <Badge variant="neutral" className="hover:bg-border/50 transition-colors">
              {post.category.name}
            </Badge>
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="More options"
              aria-expanded={menuOpen}
              className="w-8 h-8 inline-flex items-center justify-center rounded-sm text-text-secondary hover:bg-surface-secondary hover:text-text-primary cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" strokeWidth={2} />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-1 w-48 bg-surface border border-border rounded-md shadow-[var(--ov-shadow-sm)] py-space-1 z-20"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    openOverlay("share", { postId: post.id });
                  }}
                  className="w-full px-space-3 py-space-2 text-left font-label text-label-md text-text-primary hover:bg-surface-secondary flex items-center gap-space-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-text-secondary" />
                  <span>Share URL</span>
                </button>

                {isOwner ? (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        router.push(`/compose?edit=${post.id}`);
                      }}
                      className="w-full px-space-3 py-space-2 text-left font-label text-label-md text-text-primary hover:bg-surface-secondary flex items-center gap-space-2 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4 text-text-secondary" />
                      <span>Edit opinion</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleDelete}
                      className="w-full px-space-3 py-space-2 text-left font-label text-label-md text-danger hover:bg-danger-surface flex items-center gap-space-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete opinion</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        openOverlay("report", { targetType: "POST", targetId: post.id });
                      }}
                      className="w-full px-space-3 py-space-2 text-left font-label text-label-md text-text-primary hover:bg-surface-secondary flex items-center gap-space-2 cursor-pointer"
                    >
                      <Flag className="w-4 h-4 text-text-secondary" />
                      <span>Report opinion</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleBlock}
                      className="w-full px-space-3 py-space-2 text-left font-label text-label-md text-danger hover:bg-danger-surface flex items-center gap-space-2 cursor-pointer"
                    >
                      <ShieldBan className="w-4 h-4" />
                      <span>Block @{post.author.username}</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-space-2">
        <h2
          className={`font-title text-text-primary text-balance ${
            featured ? "text-headline-md" : compact ? "text-title-md" : "text-title-lg"
          }`}
        >
          <Link href={`/posts/${post.id}`} className="hover:underline">
            {post.title}
          </Link>
        </h2>
        <p className="font-body text-body-md text-text-secondary max-w-prose">
          {excerpt}
        </p>
      </div>

      <VoteBar
        agreeCount={post.agreeCount}
        disagreeCount={post.disagreeCount}
        showCounts={featured}
        height={featured ? "h-2.5" : "h-2"}
      />

      <footer className="flex flex-wrap items-center justify-between gap-space-3 pt-space-3 border-t border-border">
        <VoteControls post={post} onVoted={() => onMutated?.()} size="sm" />

        <div className="flex items-center gap-space-4 font-label text-label-md text-text-secondary">
          <Link
            href={`/posts/${post.id}`}
            className="inline-flex items-center gap-1.5 hover:text-text-primary tabular-nums"
          >
            <MessageSquare className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>
              {post.commentCount} {post.commentCount === 1 ? "comment" : "comments"}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => openOverlay("share", { postId: post.id })}
            className="hover:text-text-primary cursor-pointer"
          >
            Share
          </button>
        </div>
      </footer>
    </article>
  );
}
