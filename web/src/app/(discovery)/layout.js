"use client";

import AppShell from "@/components/layout/AppShell";
import DiscoveryHeader from "@/components/layout/DiscoveryHeader";
import { useAuthStore } from "@/stores/useAuthStore";

export default function DiscoveryLayout({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated) {
    return <AppShell>{children}</AppShell>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-text-primary">
      <DiscoveryHeader />
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>
    </div>
  );
}
