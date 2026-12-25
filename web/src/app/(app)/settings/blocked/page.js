"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LuShieldCheck as ShieldCheck } from "react-icons/lu";
import { toast } from "sonner";
import { blocksApi, usersApi } from "@/lib/api";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUIStore } from "@/stores/useUIStore";
import SettingsShell from "@/components/layout/SettingsShell";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

export default function BlockedAccountsPage() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openOverlay = useUIStore((s) => s.openOverlay);

  const { data: blockedUsers = [] } = useQuery({
    queryKey: ["blocks"],
    queryFn: () => blocksApi.list(),
    enabled: isAuthenticated,
  });

  const unblockMutation = useMutation({
    mutationFn: (username) => usersApi.unblock(username),
    onSuccess: (_, username) => {
      queryClient.invalidateQueries({ queryKey: ["blocks"] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      toast.success(`Unblocked @${username}.`);
    },
    onError: (err) => toast.error(err.message || "Could not unblock account."),
  });

  const handleUnblock = (username) => {
    openOverlay("confirm", {
      title: `Unblock @${username}?`,
      description: "Their public opinions will be visible in your feeds again.",
      confirmLabel: "Unblock",
      onConfirm: () => unblockMutation.mutateAsync(username),
    });
  };

  return (
    <SettingsShell>
      <header>
        <h1 className="font-headline text-headline-md text-text-primary">
          Blocked Accounts
        </h1>
        <p className="font-body text-body-sm text-text-secondary mt-space-1">
          Accounts you block are hidden from your feeds and cannot follow you.
        </p>
      </header>

      {blockedUsers.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No blocked accounts"
          description="You haven’t blocked anyone. You can block accounts from any post menu or public profile."
        />
      ) : (
        <div className="bg-surface border border-border rounded-xl divide-y divide-border overflow-hidden">
          {blockedUsers.map((user) => (
            <div
              key={user.id}
              className="p-space-4 md:p-space-5 flex items-center justify-between gap-space-4"
            >
              <div className="flex items-center gap-space-3 min-w-0">
                <Avatar
                  username={user.username}
                  displayName={user.displayName}
                  seed={user.avatarSeed}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="font-label text-label-lg text-text-primary truncate">
                    @{user.username}
                  </p>
                  {user.displayName && (
                    <p className="font-body text-body-sm text-text-secondary truncate">
                      {user.displayName}
                    </p>
                  )}
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleUnblock(user.username)}
              >
                Unblock
              </Button>
            </div>
          ))}
        </div>
      )}
    </SettingsShell>
  );
}
