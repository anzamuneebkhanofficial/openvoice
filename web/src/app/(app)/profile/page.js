"use client";

import Link from "next/link";
import { useAuthStore } from "@/stores/useAuthStore";
import AppShell from "@/components/layout/AppShell";
import ProfileView from "@/components/profile/ProfileView";
import EmptyState from "@/components/ui/EmptyState";

export default function MyProfilePage() {
  const currentUser = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);

  return (
    <AppShell>
      {currentUser ? (
        <ProfileView username={currentUser.username} />
      ) : hasHydrated ? (
        <EmptyState
          title="Sign in to view your profile"
          description="Create or sign in to a pseudonymous OpenVoice account to manage your opinions and followers."
          action={
            <Link
              href="/login"
              className="inline-flex items-center justify-center h-10 px-space-5 rounded-md bg-brand-primary text-on-brand-primary font-label text-label-md"
            >
              Sign in
            </Link>
          }
        />
      ) : null}
    </AppShell>
  );
}
