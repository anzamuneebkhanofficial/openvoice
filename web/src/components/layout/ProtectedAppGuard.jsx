"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/useAuthStore";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function ProtectedAppGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const accountDeletionRedirect = useAuthStore(
    (s) => s.accountDeletionRedirect
  );
  const setAccountDeletionRedirect = useAuthStore(
    (s) => s.setAccountDeletionRedirect
  );
  const setReturnTo = useAuthStore((s) => s.setReturnTo);

  useEffect(() => {
    if (
      hasHydrated &&
      !isAuthenticated &&
      !(accountDeletionRedirect && pathname === "/settings/delete-account")
    ) {
      if (accountDeletionRedirect) setAccountDeletionRedirect(false);
      const returnTo =
        typeof window !== "undefined"
          ? `${pathname || "/home"}${window.location.search}`
          : pathname || "/home";
      setReturnTo(returnTo);
      router.replace("/login");
    }
  }, [
    hasHydrated,
    isAuthenticated,
    accountDeletionRedirect,
    pathname,
    router,
    setAccountDeletionRedirect,
    setReturnTo,
  ]);

  const showGate = !hasHydrated || !isAuthenticated;

  return (
    <>
      <div aria-hidden={showGate} className={showGate ? "invisible pointer-events-none" : undefined}>
        {children}
      </div>
      {showGate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
          <LoadingSpinner label="Checking session…" />
        </div>
      )}
    </>
  );
}
