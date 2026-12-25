"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { authApi } from "@/lib/api";
import {
  getStoredSessionExpiry,
  useAuthStore,
} from "@/stores/useAuthStore";

/**
 * Hydrates the active session via TanStack React Query (GET /api/auth/me).
 */
export function useAuthQuery() {
  const pathname = usePathname();
  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.clearSession);
  const setReturnTo = useAuthStore((s) => s.setReturnTo);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setAuthCheckError = useAuthStore((s) => s.setAuthCheckError);

  const query = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => authApi.me(),
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (query.isSuccess) {
      const user = query.data?.user || null;
      if (user) setSession(user, query.data?.sessionExpiresAt);
      else {
        setAuthCheckError("The server returned an invalid session response. Retry to check again.");
      }
    } else if (query.isError) {
      if (query.error?.status === 401) {
        const storedExpiry = getStoredSessionExpiry();
        const sessionExpired =
          query.error.code === "SESSION_EXPIRED" ||
          isAuthenticated ||
          (storedExpiry !== null && storedExpiry <= Date.now());

        if (
          (isAuthenticated || sessionExpired) &&
          pathname &&
          pathname !== "/login" &&
          typeof window !== "undefined"
        ) {
          setReturnTo(`${pathname}${window.location.search}`);
        }
        clearSession(sessionExpired);
      } else {
        setAuthCheckError("Could not verify your session. Check your connection and retry.");
      }
    }
  }, [
    query.isSuccess,
    query.isError,
    query.data,
    query.error,
    isAuthenticated,
    pathname,
    setSession,
    clearSession,
    setReturnTo,
    setAuthCheckError,
  ]);

  return query;
}
