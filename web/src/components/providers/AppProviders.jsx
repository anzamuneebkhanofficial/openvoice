"use client";

import { Suspense, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import NextTopLoader from "nextjs-toploader";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Toaster } from "sonner";
import { useAuthQuery } from "@/hooks/useAuthQuery";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUIStore } from "@/stores/useUIStore";

const GlobalOverlayHost = dynamic(
  () => import("@/components/overlays/GlobalOverlayHost"),
  { ssr: false }
);

function AuthHydrator() {
  const query = useAuthQuery();
  const authCheckError = useAuthStore((s) => s.authCheckError);
  const sessionExpired = useAuthStore((s) => s.sessionExpired);
  const accountDeletionRedirect = useAuthStore(
    (s) => s.accountDeletionRedirect
  );
  const setAccountDeletionRedirect = useAuthStore(
    (s) => s.setAccountDeletionRedirect
  );
  const setReturnTo = useAuthStore((s) => s.setReturnTo);
  const pathname = usePathname();
  const showSessionExpired = sessionExpired && pathname !== "/login";

  useEffect(() => {
    if (accountDeletionRedirect && pathname !== "/settings/delete-account") {
      setAccountDeletionRedirect(false);
    }
  }, [accountDeletionRedirect, pathname, setAccountDeletionRedirect]);

  if (!authCheckError && !showSessionExpired) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-4 right-4 z-[60] flex max-w-sm items-center gap-space-3 rounded-lg border border-danger bg-surface p-space-4 shadow-lg"
    >
      <p className="font-body text-body-sm text-text-primary">
        {showSessionExpired
          ? "Session expired, please log in again."
          : authCheckError}
      </p>
      {showSessionExpired ? (
        <Link
          href="/login"
          className="shrink-0 font-label text-label-md text-text-primary underline"
        >
          Log in
        </Link>
      ) : (
        <>
          <button
            type="button"
            disabled={query.isFetching}
            onClick={() => query.refetch()}
            className="shrink-0 font-label text-label-md text-text-primary underline disabled:opacity-50"
          >
            {query.isFetching ? "Retrying…" : "Retry"}
          </button>
          {authCheckError && pathname !== "/login" && (
            <Link
              href="/login"
              onClick={() => {
                if (pathname) {
                  setReturnTo(`${pathname}${window.location.search}`);
                }
              }}
              className="shrink-0 font-label text-label-md text-text-primary underline"
            >
              Sign in
            </Link>
          )}
        </>
      )}
    </div>
  );
}

export default function AppProviders({ children }) {
  const activeOverlay = useUIStore((state) => state.activeOverlay);
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  useEffect(() => {
    let wasAuthenticated = useAuthStore.getState().isAuthenticated;
    return useAuthStore.subscribe((state) => {
      if (wasAuthenticated && !state.isAuthenticated) {
        queryClient.clear();
      }
      wasAuthenticated = state.isAuthenticated;
    });
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <NextTopLoader
        color="#111311"
        height={3}
        showSpinner={false}
        shadow={false}
        crawlSpeed={180}
        speed={220}
      />
      <Suspense fallback={null}>
        <AuthHydrator />
      </Suspense>
      {children}
      {activeOverlay ? <GlobalOverlayHost /> : null}
      <Toaster
        position="bottom-right"
        richColors={false}
        closeButton
        toastOptions={{
          duration: 3500,
        }}
      />
    </QueryClientProvider>
  );
}
