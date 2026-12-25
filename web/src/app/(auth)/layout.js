"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/useAuthStore";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

/**
 * Keep the one-time recovery code available before redirecting authenticated users.
 */
export default function AuthLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const pendingRecoveryCode = useAuthStore((s) => s.pendingRecoveryCode);

  const isRecoverySetup = pathname === "/account/recovery-code";
  const shouldRedirectToRecovery =
    hasHydrated && Boolean(pendingRecoveryCode) && !isRecoverySetup;
  const shouldRedirectHome =
    hasHydrated && isAuthenticated && !pendingRecoveryCode && !isRecoverySetup;

  useEffect(() => {
    if (shouldRedirectToRecovery) {
      router.replace("/account/recovery-code");
    } else if (shouldRedirectHome) {
      router.replace("/home");
    }
  }, [shouldRedirectHome, shouldRedirectToRecovery, router]);

  if (shouldRedirectHome || shouldRedirectToRecovery) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingSpinner
          label={
            shouldRedirectToRecovery
              ? "Opening recovery code…"
              : "Redirecting to Home Feed…"
          }
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-center bg-background text-text-primary p-space-4 py-space-10">
      {children}
    </div>
  );
}
