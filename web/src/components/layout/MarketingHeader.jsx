"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LuChevronDown as ChevronDown,
  LuHouse as Home,
  LuLogOut as LogOut,
  LuSettings as Settings,
  LuUser as User,
} from "react-icons/lu";
import { toast } from "sonner";
import OpenVoiceLogo from "@/components/brand/OpenVoiceLogo";
import Avatar from "@/components/ui/Avatar";
import PublicMobileMenu from "@/components/layout/PublicMobileMenu";
import { useAuthStore } from "@/stores/useAuthStore";
import { authApi } from "@/lib/api";
import { cn } from "@/lib/formatters";

const NAV_LINKS = [
  { href: "/about", label: "About" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/explore", label: "Explore" },
  { href: "/privacy-and-security", label: "Privacy" },
];

export default function MarketingHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const clearSession = useAuthStore((s) => s.clearSession);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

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

  const handleLogout = () => {
    setMenuOpen(false);
    logoutMutation.mutate();
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-surface border-b border-border">
      <div className="max-w-6xl mx-auto h-full px-space-4 md:px-space-6 flex items-center justify-between gap-space-2 sm:gap-space-4">
        <Link href={isAuthenticated ? "/home" : "/"} className="rounded-sm shrink-0">
          <OpenVoiceLogo variant="horizontal-light" size={30} />
        </Link>

        <nav
          aria-label="Primary marketing navigation"
          className="hidden md:flex items-center gap-space-6"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "font-label text-label-lg py-space-1 border-b-2 transition-colors",
                  active
                    ? "text-text-primary border-brand-accent"
                    : "text-text-secondary hover:text-text-primary border-transparent"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <PublicMobileMenu isAuthenticated={isAuthenticated} />

        <div
          className={cn(
            "flex items-center gap-space-1 sm:gap-space-3 shrink-0",
            hasHydrated && !isAuthenticated && "hidden sm:flex"
          )}
        >
          {!hasHydrated ? (
            <div
              role="status"
              className="hidden sm:block h-10 w-32 rounded-full bg-surface-secondary border border-border animate-pulse"
              aria-label="Checking session"
            />
          ) : isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-space-2 h-10 pl-space-1.5 pr-space-3 rounded-full border border-border bg-surface hover:bg-surface-secondary transition-colors cursor-pointer"
              >
                <Avatar
                  username={user?.username || "OV"}
                  displayName={user?.displayName || ""}
                  seed={user?.avatarSeed || "ov"}
                  size="sm"
                />
                <span className="hidden sm:inline font-label text-label-md text-text-primary max-w-[120px] truncate">
                  @{user?.username}
                </span>
                <ChevronDown className="w-4 h-4 text-text-secondary shrink-0" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-md shadow-[var(--ov-shadow-sm)] py-space-1 z-40"
                >
                  <Link
                    href="/home"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="w-full px-space-3 py-space-2 font-label text-label-md text-text-primary hover:bg-surface-secondary flex items-center gap-space-2"
                  >
                    <Home className="w-4 h-4 text-text-secondary" />
                    <span>Home</span>
                  </Link>
                  <Link
                    href="/profile"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="w-full px-space-3 py-space-2 font-label text-label-md text-text-primary hover:bg-surface-secondary flex items-center gap-space-2"
                  >
                    <User className="w-4 h-4 text-text-secondary" />
                    <span>Profile</span>
                  </Link>
                  <Link
                    href="/settings/account"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="w-full px-space-3 py-space-2 font-label text-label-md text-text-primary hover:bg-surface-secondary flex items-center gap-space-2"
                  >
                    <Settings className="w-4 h-4 text-text-secondary" />
                    <span>Settings</span>
                  </Link>
                  <div className="my-space-1 border-t border-border" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full px-space-3 py-space-2 text-left font-label text-label-md text-danger hover:bg-danger-surface flex items-center gap-space-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center justify-center h-11 px-space-2 sm:px-space-4 rounded-md border border-border bg-surface text-text-primary hover:bg-surface-secondary font-label text-label-lg transition-colors"
              >
                <span className="sm:hidden">Sign in</span>
                <span className="hidden sm:inline">Sign in</span>
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center h-11 px-space-2 sm:px-space-4 rounded-md bg-brand-primary text-on-brand-primary hover:bg-brand-primary-hover font-label text-label-lg transition-colors whitespace-nowrap"
              >
                <span className="sm:hidden">Sign up</span>
                <span className="hidden sm:inline">Create account</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
