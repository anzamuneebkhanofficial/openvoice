"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { blocksApi, settingsApi } from "@/lib/api";
import { useAuthStore } from "@/stores/useAuthStore";
import SettingsShell from "@/components/layout/SettingsShell";

export default function PrivacySettingsPage() {
  const currentUser = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const queryClient = useQueryClient();

  const toggleApprovalMutation = useMutation({
    mutationFn: (next) =>
      settingsApi.updateProfile({ followApprovalRequired: next }),
    onSuccess: (data, next) => {
      if (data?.user) setSession(data.user);
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success(
        next
          ? "New followers now require approval."
          : "Anyone can follow your profile directly."
      );
    },
    onError: (err) => toast.error(err.message || "Could not update privacy setting."),
  });

  const { data: blockedUsers = [] } = useQuery({
    queryKey: ["blocks"],
    queryFn: () => blocksApi.list(),
    enabled: isAuthenticated,
  });

  const toggleApproval = () => {
    if (!currentUser) return;
    toggleApprovalMutation.mutate(!currentUser.followApprovalRequired);
  };

  return (
    <SettingsShell>
      <header>
        <h1 className="font-headline text-headline-md text-text-primary">
          Privacy Settings
        </h1>
        <p className="font-body text-body-sm text-text-secondary mt-space-1">
          Control how others interact with your pseudonymous profile.
        </p>
      </header>

      <section className="bg-surface border border-border rounded-lg p-space-6 flex flex-col gap-space-4">
        <div className="flex items-start justify-between gap-space-4">
          <div>
            <h2 className="font-title text-title-md text-text-primary">
              Require follow approval
            </h2>
            <p className="font-body text-body-sm text-text-secondary mt-1">
              When enabled, people must send a follow request that you approve from
              Notifications.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={Boolean(currentUser?.followApprovalRequired)}
            onClick={toggleApproval}
            className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
              currentUser?.followApprovalRequired
                ? "bg-brand-primary"
                : "bg-surface-secondary border border-border"
            }`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 rounded-full bg-surface border border-border transition-transform ${
                currentUser?.followApprovalRequired ? "left-5" : "left-0.5"
              }`}
            />
          </button>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-lg p-space-6 flex flex-wrap items-center justify-between gap-space-4">
        <div>
          <h2 className="font-title text-title-md text-text-primary">
            Blocked Accounts
          </h2>
          <p className="font-body text-body-sm text-text-secondary mt-0.5 tabular-nums">
            {blockedUsers.length}{" "}
            {blockedUsers.length === 1 ? "account" : "accounts"} currently blocked.
          </p>
        </div>
        <Link
          href="/settings/blocked"
          className="h-10 px-space-4 inline-flex items-center rounded-md border border-border bg-surface hover:bg-surface-secondary font-label text-label-md text-text-primary shrink-0"
        >
          Manage Blocked
        </Link>
      </section>

      <section className="bg-surface border border-border rounded-lg p-space-6 flex flex-col gap-space-2">
        <h2 className="font-title text-title-md text-text-primary">
          Public Visibility &amp; Data Minimization
        </h2>
        <p className="font-body text-body-sm text-text-secondary">
          OpenVoice is a public discussion platform. Your published opinions, comments,
          and username are publicly visible on the web. We do not collect or display
          your email address, phone number, or contact list.
        </p>
        <div className="flex flex-wrap gap-space-4 pt-space-2 font-label text-label-md">
          <Link href="/privacy-and-security" className="text-text-primary underline">
            Privacy &amp; Security Overview
          </Link>
          <Link href="/settings/delete-account" className="text-danger underline">
            Delete account
          </Link>
        </div>
      </section>
    </SettingsShell>
  );
}
