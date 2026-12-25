"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUIStore } from "@/stores/useUIStore";
import SettingsShell from "@/components/layout/SettingsShell";
import Button from "@/components/ui/Button";

export default function AccountSettingsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const openOverlay = useUIStore((s) => s.openOverlay);

  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      clearSession();
      queryClient.clear();
      toast.success("Logged out.");
      router.push("/");
    },
    onError: (err) => toast.error(err.message || "Could not log out."),
  });

  const logoutAllMutation = useMutation({
    mutationFn: () => authApi.logoutAll(),
    onSuccess: () => {
      clearSession();
      queryClient.clear();
      toast.success("All sessions revoked.");
      router.push("/");
    },
    onError: (err) => toast.error(err.message || "Could not revoke sessions."),
  });

  const handleLogout = () => {
    openOverlay("confirm", {
      title: "Log out of OpenVoice?",
      confirmLabel: "Log out",
      onConfirm: () => logoutMutation.mutateAsync(),
    });
  };

  const handleLogoutAll = () => {
    openOverlay("confirm", {
      title: "Log out of all sessions?",
      description:
        "This ends your current session and revokes every other active web session.",
      confirmLabel: "Log out all sessions",
      destructive: true,
      onConfirm: () => logoutAllMutation.mutateAsync(),
    });
  };

  return (
    <SettingsShell>
      <header>
        <h1 className="font-headline text-headline-md text-text-primary">
          Account settings
        </h1>
        <p className="font-body text-body-sm text-text-secondary mt-space-1">
          Manage your pseudonymous credentials and active sessions.
        </p>
      </header>

      <section className="bg-surface border border-border rounded-lg p-space-6 flex flex-col gap-space-3">
        <h2 className="font-title text-title-md text-text-primary">
          Account information
        </h2>
        <div className="flex items-center justify-between py-space-2 border-b border-border gap-space-4">
          <span className="font-label text-label-md text-text-secondary">
            Pseudonymous username
          </span>
          <span className="font-label text-label-lg text-text-primary">
            {currentUser ? `@${currentUser.username}` : "Not signed in"}
          </span>
        </div>
        <div className="flex items-center justify-between py-space-2 gap-space-4">
          <span className="font-label text-label-md text-text-secondary">
            Account type
          </span>
          <span className="font-label text-label-md text-text-primary">
            Standard account
          </span>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-lg p-space-6 flex flex-wrap items-center justify-between gap-space-4">
        <div>
          <h2 className="font-title text-title-md text-text-primary">
            Password &amp; Recovery Code
          </h2>
          <p className="font-body text-body-sm text-text-secondary mt-0.5">
            Change your password or check your recovery-code status.
          </p>
        </div>
        <Link
          href="/settings/security"
          className="h-10 px-space-4 inline-flex items-center rounded-md border border-border bg-surface hover:bg-surface-secondary font-label text-label-md text-text-primary shrink-0"
        >
          Open security settings
        </Link>
      </section>

      <section className="bg-surface border border-border rounded-lg p-space-6 flex flex-col gap-space-4">
        <h2 className="font-title text-title-md text-text-primary">Session actions</h2>
        <div className="flex flex-wrap gap-space-3">
          <Button variant="secondary" onClick={handleLogout}>
            Log out
          </Button>
          <Button variant="secondary" onClick={handleLogoutAll}>
            Log out all sessions
          </Button>
        </div>
      </section>

      <section className="bg-danger-surface border border-danger rounded-lg p-space-6 flex flex-col sm:flex-row sm:items-center justify-between gap-space-4">
        <div>
          <h2 className="font-title text-title-md text-on-danger-surface">
            Delete account
          </h2>
          <p className="font-body text-body-sm text-on-danger-surface mt-0.5">
            Permanently close your pseudonymous account and revoke all sessions.
          </p>
        </div>
        <Link
          href="/settings/delete-account"
          className="h-10 px-space-4 inline-flex items-center justify-center rounded-md bg-danger text-on-danger hover:opacity-90 font-label text-label-md shrink-0"
        >
          Delete account
        </Link>
      </section>
    </SettingsShell>
  );
}
