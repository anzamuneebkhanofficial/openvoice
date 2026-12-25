"use client";

import { create } from "zustand";

/**
 * Global UI & overlay state (sidebar collapse, mobile drawer, reusable modals/dialogs).
 */
export const useUIStore = create((set) => ({
  sidebarCollapsed: false,
  mobileDrawerOpen: false,

  // Overlays: null or { type, payload }
  // Supported types: 'compose' | 'share' | 'report' | 'confirm' | 'authGate'
  activeOverlay: null,

  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  openMobileDrawer: () => set({ mobileDrawerOpen: true }),
  closeMobileDrawer: () => set({ mobileDrawerOpen: false }),

  openOverlay: (type, payload = {}) =>
    set({ activeOverlay: { type, payload } }),
  closeOverlay: () => set({ activeOverlay: null }),
}));
