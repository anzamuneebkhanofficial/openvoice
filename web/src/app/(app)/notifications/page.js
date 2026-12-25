"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LuBell as Bell,
  LuCheckCheck as CheckCheck,
  LuMessageSquare as MessageSquare,
  LuShieldAlert as ShieldAlert,
  LuShieldCheck as ShieldCheck,
  LuUserCheck as UserCheck,
  LuUserPlus as UserPlus,
} from "react-icons/lu";
import { toast } from "sonner";
import { notificationsApi } from "@/lib/api";
import { useAuthStore } from "@/stores/useAuthStore";
import { formatRelativeTime, getNotificationGroupLabel } from "@/lib/formatters";
import AppShell from "@/components/layout/AppShell";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

const TYPE_META = {
  NEW_FOLLOWER: { icon: UserPlus, label: "New follower" },
  FOLLOW_REQUEST: { icon: UserPlus, label: "Follow request" },
  FOLLOW_ACCEPTED: { icon: UserCheck, label: "Request accepted" },
  COMMENT: { icon: MessageSquare, label: "Comment" },
  REPLY: { icon: MessageSquare, label: "Reply" },
  MODERATION: { icon: ShieldAlert, label: "Community notice" },
  SECURITY: { icon: ShieldCheck, label: "Security event" },
};

export default function NotificationsPage() {
  const [mounted, setMounted] = useState(false);
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationsApi.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("All notifications marked as read.");
    },
  });

  const followRequestMutation = useMutation({
    mutationFn: ({ requestId, accept }) =>
      accept
        ? notificationsApi.acceptRequest(requestId)
        : notificationsApi.declineRequest(requestId),
    onSuccess: (_, { accept }) => {
      if (accept) toast.success("Follow request accepted.");
      else toast("Follow request declined.");
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      refetch();
    },
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const { data: notifications = [], refetch } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationsApi.list(),
    enabled: isAuthenticated,
  });

  const markRead = (id) => markReadMutation.mutate(id);

  const markAllRead = () => markAllReadMutation.mutate();

  const respondFollowRequest = (requestId, accept) =>
    followRequestMutation.mutate({ requestId, accept });

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  const grouped = notifications.reduce((acc, notif) => {
    const label = mounted ? getNotificationGroupLabel(notif.createdAt) : "Recent";
    if (!acc[label]) acc[label] = [];
    acc[label].push(notif);
    return acc;
  }, {});

  const groupOrder = ["Today", "Yesterday", "This Week", "Earlier", "Recent"];

  return (
    <AppShell>
      <header className="flex flex-wrap items-center justify-between gap-space-4">
        <div>
          <h1 className="font-headline text-headline-md text-text-primary">
            Notifications
          </h1>
          <p className="font-body text-body-sm text-text-secondary mt-space-1 tabular-nums">
            {unreadCount > 0
              ? `${unreadCount} unread ${unreadCount === 1 ? "notification" : "notifications"}`
              : "All caught up"}
          </p>
        </div>

        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={markAllRead}>
            <CheckCheck className="w-4 h-4" />
            <span>Mark All as Read</span>
          </Button>
        )}
      </header>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="Follow requests, comments, replies, and account security events will appear here."
        />
      ) : (
        <div className="flex flex-col gap-space-6">
          {groupOrder
            .filter((g) => grouped[g]?.length > 0)
            .map((groupName) => (
              <section key={groupName} className="flex flex-col gap-space-3">
                <h2 className="font-label text-label-md text-text-secondary">
                  {groupName}
                </h2>
                <div className="bg-surface border border-border rounded-xl divide-y divide-border overflow-hidden">
                  {grouped[groupName].map((notif) => {
                    const meta = TYPE_META[notif.type] || TYPE_META.SECURITY;
                    const Icon = meta.icon;
                    const actor = notif.actor || null;
                    const isUnread = !notif.readAt;
                    const href = notif.postId
                      ? `/posts/${notif.postId}`
                      : actor
                      ? `/u/${actor.username}`
                      : null;

                    return (
                      <article
                        key={notif.id}
                        className={`p-space-4 md:p-space-5 flex items-start gap-space-3 transition-colors ${
                          isUnread ? "bg-surface" : "bg-background"
                        }`}
                      >
                        <div className="relative w-9 h-9 rounded-full bg-surface-secondary border border-border flex items-center justify-center shrink-0 text-text-primary mt-0.5">
                          <Icon className="w-4 h-4" strokeWidth={1.75} />
                          {isUnread && (
                            <span
                              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-brand-accent"
                              aria-label="Unread"
                            />
                          )}
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col gap-space-2">
                          <div className="flex flex-wrap items-baseline justify-between gap-space-2">
                            <p className="font-body text-body-sm text-text-primary">
                              {actor && (
                                <Link
                                  href={`/u/${actor.username}`}
                                  onClick={() => isUnread && markRead(notif.id)}
                                  className="font-label font-semibold hover:underline mr-1"
                                >
                                  @{actor.username}
                                </Link>
                              )}
                              <span>{notif.message}</span>
                            </p>
                            <span
                              className="font-label text-label-sm text-text-secondary shrink-0"
                              suppressHydrationWarning
                            >
                              {mounted ? formatRelativeTime(notif.createdAt) : "Recent"}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-space-2">
                            {notif.type === "FOLLOW_REQUEST" &&
                              notif.requestId &&
                              isUnread && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() => respondFollowRequest(notif.requestId, true)}
                                  >
                                    Accept
                                  </Button>
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => respondFollowRequest(notif.requestId, false)}
                                  >
                                    Decline
                                  </Button>
                                </>
                              )}

                            {href && (
                              <Link
                                href={href}
                                onClick={() => isUnread && markRead(notif.id)}
                                className="font-label text-label-sm text-text-secondary hover:text-text-primary underline underline-offset-2"
                              >
                                {notif.postId ? "View discussion" : "View profile"}
                              </Link>
                            )}

                            {isUnread && notif.type !== "FOLLOW_REQUEST" && (
                              <button
                                type="button"
                                onClick={() => markRead(notif.id)}
                                className="font-label text-label-sm text-text-secondary hover:text-text-primary cursor-pointer"
                              >
                                Mark as read
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
        </div>
      )}
    </AppShell>
  );
}
