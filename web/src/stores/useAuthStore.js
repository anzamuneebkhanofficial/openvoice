"use client";

import { create } from "zustand";

export const SESSION_EXPIRY_STORAGE_KEY = "openvoice.sessionExpiresAt";

export function getStoredSessionExpiry() {
  if (typeof window === "undefined") return null;

  try {
    const storedExpiry = window.localStorage.getItem(SESSION_EXPIRY_STORAGE_KEY);
    const expiry = storedExpiry ? Date.parse(storedExpiry) : NaN;
    return Number.isFinite(expiry) ? expiry : null;
  } catch (error) {
    console.error("Could not read session expiry metadata.", error);
    return null;
  }
}

function persistSessionExpiry(sessionExpiresAt) {
  if (typeof window === "undefined" || !sessionExpiresAt) return;

  try {
    window.localStorage.setItem(
      SESSION_EXPIRY_STORAGE_KEY,
      new Date(sessionExpiresAt).toISOString()
    );
  } catch (error) {
    console.error("Could not save session expiry metadata.", error);
  }
}

function clearStoredSessionExpiry() {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(SESSION_EXPIRY_STORAGE_KEY);
  } catch (error) {
    console.error("Could not clear session expiry metadata.", error);
  }
}

/**
 * Live session store hydrated by useAuthQuery (TanStack React Query: GET /api/auth/me).
 * One-time recovery code lives in memory ONLY and is never persisted.
 */
export const useAuthStore = create((set) => ({
  user: null,
  currentUserId: null,
  isAuthenticated: false,
  hasHydrated: false,
  pendingRecoveryCode: null,
  returnTo: null,
  accountDeletionRedirect: false,
  sessionExpired: false,
  authCheckError: null,

  setSession: (user, sessionExpiresAt) => {
    persistSessionExpiry(sessionExpiresAt);
    set({
      user: user || null,
      currentUserId: user?.id || null,
      isAuthenticated: Boolean(user),
      hasHydrated: true,
      accountDeletionRedirect: false,
      sessionExpired: false,
      authCheckError: null,
    });
  },

  clearSession: (sessionExpired = false) => {
    clearStoredSessionExpiry();
    set({
      user: null,
      currentUserId: null,
      isAuthenticated: false,
      hasHydrated: true,
      pendingRecoveryCode: null,
      sessionExpired,
      authCheckError: null,
    });
  },

  setAuthCheckError: (message) => set({ authCheckError: message }),

  setPendingRecoveryCode: (code) => set({ pendingRecoveryCode: code }),
  clearPendingRecoveryCode: () => set({ pendingRecoveryCode: null }),

  setReturnTo: (path) => set({ returnTo: path }),
  setAccountDeletionRedirect: (value) =>
    set({ accountDeletionRedirect: value }),
  consumeReturnTo: () => {
    let value = null;
    set((state) => {
      value = state.returnTo;
      return { returnTo: null };
    });
    return value;
  },
}));
