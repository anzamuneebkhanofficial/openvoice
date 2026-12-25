"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LuBell as Bell,
  LuCompass as Compass,
  LuFolderKanban as FolderKanban,
  LuGlobe as Globe,
  LuHouse as Home,
  LuLogOut as LogOut,
  LuMenu as Menu,
  LuPlus as Plus,
  LuSearch as Search,
  LuSettings as Settings,
  LuSquarePen as SquarePen,
  LuUser as User,
  LuUsers as Users,
  LuX as X,
} from "react-icons/lu";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUIStore } from "@/stores/useUIStore";
import { authApi, notificationsApi, postsApi, usersApi } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import { cn, formatCount } from "@/lib/formatters";
import OpenVoiceLogo from "@/components/brand/OpenVoiceLogo";
import Avatar from "@/components/ui/Avatar";

const NAV_ITEMS = [
  { href: "/", label: "Main website", icon: Globe },
  { href: "/home", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/following", label: "Following", icon: Users },
  { href: "/categories/public-services", matchPrefix: "/categories", label: "Categories", icon: FolderKanban },
  { href: "/notifications", label: "Notifications", icon: Bell, showUnread: true },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings/account", matchPrefix: "/settings", label: "Settings", icon: Settings },
];

export default function AppShell({ children, hideRightRail = false }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const drawerRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState("");

  const currentUser = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const clearSession = useAuthStore((s) => s.clearSession);

  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const mobileDrawerOpen = useUIStore((s) => s.mobileDrawerOpen);
  const openMobileDrawer = useUIStore((s) => s.openMobileDrawer);
  const closeMobileDrawer = useUIStore((s) => s.closeMobileDrawer);
  const openOverlay = useUIStore((s) => s.openOverlay);

  const { data: notifItems = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationsApi.list(),
    enabled: isAuthenticated,
  });

  const { data: trendingData } = useQuery({
    queryKey: ["rail-trending"],
    queryFn: () => postsApi.list({ sort: "trending", limit: 3, scope: "explore" }),
  });

  const { data: suggestedUsers = [] } = useQuery({
    queryKey: ["rail-suggested"],
    queryFn: () => usersApi.suggested(3),
  });

  const unreadCount = notifItems.filter((n) => !n.readAt).length;
  const trendingPosts = trendingData?.items || [];

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (mobileDrawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileDrawerOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileDrawerOpen]);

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
    openOverlay("confirm", {
      title: "Log out of OpenVoice?",
      description: "You can sign back in anytime with your username and password.",
      confirmLabel: "Log out",
      onConfirm: () => logoutMutation.mutateAsync(),
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    router.push(
      searchQuery.trim()
        ? `/search?q=${encodeURIComponent(searchQuery.trim())}`
        : "/search"
    );
  };

  const isActive = (item) =>
    item.matchPrefix ? pathname.startsWith(item.matchPrefix) : pathname === item.href;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background text-text-primary">
      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-30 h-14 bg-surface border-b border-border px-space-4 flex items-center justify-between">
        <button
          type="button"
          onClick={openMobileDrawer}
          aria-label="Open navigation menu"
          className="w-9 h-9 inline-flex items-center justify-center rounded-sm text-text-primary hover:bg-surface-secondary cursor-pointer"
        >
          <Menu className="w-5 h-5" strokeWidth={1.75} />
        </button>
        <Link href="/home">
          <OpenVoiceLogo variant="horizontal-light" size={24} />
        </Link>
        <Link
          href="/search"
          aria-label="Search OpenVoice"
          className="w-9 h-9 inline-flex items-center justify-center rounded-sm text-text-primary hover:bg-surface-secondary"
        >
          <Search className="w-5 h-5" strokeWidth={1.75} />
        </Link>
      </header>

      {/* Desktop / Tablet Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col justify-between bg-surface border-r border-border h-screen sticky top-0 p-space-3 lg:p-space-4 shrink-0 transition-[width] duration-[120ms]",
          sidebarCollapsed ? "w-[76px]" : "w-[76px] lg:w-[256px]"
        )}
      >
        <div className="flex flex-col gap-space-6">
          <div className="flex items-center justify-between px-space-1 pt-space-1 gap-space-2">
            <Link href="/home" className="overflow-hidden">
              {sidebarCollapsed ? (
                <OpenVoiceLogo variant="compact" />
              ) : (
                <>
                  <span className="hidden lg:inline-flex">
                    <OpenVoiceLogo variant="horizontal-light" size={28} />
                  </span>
                  <span className="lg:hidden inline-flex">
                    <OpenVoiceLogo variant="compact" />
                  </span>
                </>
              )}
            </Link>
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-sm text-text-secondary hover:bg-surface-secondary hover:text-text-primary cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <nav aria-label="Main application navigation" className="flex flex-col gap-space-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-label={item.label}
                  title={item.label}
                  className={cn(
                    "relative flex items-center justify-between h-11 px-space-3 rounded-md font-label text-label-lg transition-colors duration-[120ms]",
                    sidebarCollapsed ? "justify-center" : "justify-center lg:justify-between",
                    active
                      ? "bg-brand-primary text-on-brand-primary"
                      : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
                  )}
                >
                  <span className="flex items-center gap-space-3">
                    <Icon className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span
                      className={cn(
                        sidebarCollapsed ? "hidden" : "hidden lg:inline"
                      )}
                    >
                      {item.label}
                    </span>
                  </span>
                  {item.showUnread && unreadCount > 0 && (
                    <span
                      className={cn(
                        "w-2.5 h-2.5 rounded-full bg-brand-accent shrink-0",
                        sidebarCollapsed
                          ? "absolute top-2 right-2"
                          : "lg:static absolute top-2 right-2"
                      )}
                      aria-label={`${unreadCount} unread notifications`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/compose"
            title="Create opinion"
            className="flex items-center justify-center gap-space-2 h-11 px-space-3 rounded-md bg-brand-accent text-on-brand-accent border border-transparent font-label text-label-lg hover:opacity-90 transition-opacity"
          >
            <SquarePen className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className={cn(sidebarCollapsed ? "hidden" : "hidden lg:inline")}>
              Create opinion
            </span>
          </Link>
        </div>

        <div className="pt-space-4 border-t border-border flex items-center justify-between gap-space-2">
          <Link
            href="/profile"
            className={cn(
              "flex items-center gap-space-2 overflow-hidden min-w-0",
              sidebarCollapsed ? "mx-auto" : "mx-auto lg:mx-0"
            )}
            title={currentUser ? `@${currentUser.username}` : "Account"}
          >
            <Avatar
              username={currentUser?.username || "OV"}
              displayName={currentUser?.displayName || ""}
              seed={currentUser?.avatarSeed || "ov"}
              size="sm"
            />
            <div
              className={cn(
                "truncate",
                sidebarCollapsed ? "hidden" : "hidden lg:block"
              )}
            >
              <p className="font-label text-label-md text-text-primary truncate">
                {currentUser ? `@${currentUser.username}` : "Visitor"}
              </p>
              <p className="font-label text-label-sm text-text-secondary">
                {isAuthenticated ? "Standard account" : "Sign in to post"}
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
            className={cn(
              "w-8 h-8 items-center justify-center rounded-sm text-text-secondary hover:bg-surface-secondary hover:text-text-primary cursor-pointer shrink-0",
              sidebarCollapsed ? "hidden" : "hidden lg:inline-flex"
            )}
          >
            <LogOut className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 min-w-0 px-space-4 md:px-space-8 py-space-6 pb-24 md:pb-space-12 flex justify-center"
      >
        <div className="w-full max-w-[650px] flex flex-col gap-space-6">
          {children}
        </div>
      </main>

      {/* Right Discovery Rail (Desktop >= 1280px) */}
      {!hideRightRail && (
        <aside className="hidden xl:flex flex-col gap-space-6 w-[300px] shrink-0 p-space-6 border-l border-border bg-surface h-screen sticky top-0 overflow-y-auto">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <Search
              className="w-4 h-4 text-text-secondary absolute left-3 pointer-events-none"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search OpenVoice…"
              aria-label="Search OpenVoice"
              className="w-full h-10 pl-9 pr-space-3 rounded-md bg-surface border border-border text-body-sm text-text-primary placeholder:text-text-secondary outline-none focus:border-brand-primary"
            />
          </form>

          <section className="bg-surface border border-border rounded-lg p-space-4 flex flex-col gap-space-3">
            <h2 className="font-title text-title-md text-text-primary">
              Trending discussions
            </h2>
            {trendingPosts.map((p) => {
              const cat = CATEGORIES.find((c) => c.slug === p.categorySlug);
              return (
                <Link
                  key={p.id}
                  href={`/posts/${p.id}`}
                  className="flex flex-col gap-0.5 hover:bg-surface-secondary -mx-space-2 px-space-2 py-space-1.5 rounded-sm transition-colors"
                >
                  <span className="font-label text-label-md text-text-primary line-clamp-2">
                    {p.title}
                  </span>
                  <span className="font-label text-label-sm text-text-secondary tabular-nums">
                    {formatCount(p.agreeCount + p.disagreeCount)}{" "}
                    {p.agreeCount + p.disagreeCount === 1 ? "vote" : "votes"} ·{" "}
                    {cat?.name || "General"}
                  </span>
                </Link>
              );
            })}
          </section>

          <section className="bg-surface border border-border rounded-lg p-space-4 flex flex-col gap-space-3">
            <h2 className="font-title text-title-md text-text-primary">
              Popular categories
            </h2>
            <div className="flex flex-wrap gap-space-2">
              {CATEGORIES.map((c) => (
                <Link
                  key={c.slug}
                  href={`/categories/${c.slug}`}
                  className="px-space-3 py-space-1 rounded-full bg-surface-secondary border border-border hover:border-brand-primary font-label text-label-sm text-text-primary transition-colors"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </section>

          {suggestedUsers.length > 0 && (
            <section className="bg-surface border border-border rounded-lg p-space-4 flex flex-col gap-space-3">
              <h2 className="font-title text-title-md text-text-primary">
                Suggested profiles
              </h2>
              {suggestedUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-space-2"
                >
                  <Link
                    href={`/u/${u.username}`}
                    className="flex items-center gap-space-2 min-w-0"
                  >
                    <Avatar
                      username={u.username}
                      displayName={u.displayName}
                      seed={u.avatarSeed}
                      size="sm"
                    />
                    <span className="font-label text-label-md text-text-primary hover:underline truncate">
                      @{u.username}
                    </span>
                  </Link>
                  <Link
                    href={`/u/${u.username}`}
                    aria-label={`View @${u.username}'s profile`}
                    className="h-8 px-space-3 inline-flex items-center rounded-sm border border-border bg-surface hover:bg-surface-secondary font-label text-label-sm text-text-primary shrink-0"
                  >
                    View
                  </Link>
                </div>
              ))}
            </section>
          )}
        </aside>
      )}

      {/* Mobile 5-Tab Bottom Navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-surface border-t border-border grid grid-cols-5 items-center"
      >
        <Link
          href="/home"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 font-label text-label-sm",
            pathname === "/home" ? "text-text-primary font-semibold" : "text-text-secondary"
          )}
        >
          <Home className="w-5 h-5" strokeWidth={1.75} />
          <span>Home</span>
        </Link>
        <Link
          href="/explore"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 font-label text-label-sm",
            pathname === "/explore" ? "text-text-primary font-semibold" : "text-text-secondary"
          )}
        >
          <Compass className="w-5 h-5" strokeWidth={1.75} />
          <span>Explore</span>
        </Link>
        <Link
          href="/compose"
          aria-label="Create opinion"
          className="flex flex-col items-center justify-center"
        >
          <span className="w-10 h-10 rounded-full bg-brand-accent border border-transparent flex items-center justify-center text-on-brand-accent">
            <Plus className="w-5 h-5" strokeWidth={2} />
          </span>
        </Link>
        <Link
          href="/notifications"
          className={cn(
            "relative flex flex-col items-center justify-center gap-0.5 font-label text-label-sm",
            pathname === "/notifications" ? "text-text-primary font-semibold" : "text-text-secondary"
          )}
        >
          <span className="relative">
            <Bell className="w-5 h-5" strokeWidth={1.75} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-brand-accent" />
            )}
          </span>
          <span>Alerts</span>
        </Link>
        <Link
          href="/profile"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 font-label text-label-sm",
            pathname === "/profile" ? "text-text-primary font-semibold" : "text-text-secondary"
          )}
        >
          <User className="w-5 h-5" strokeWidth={1.75} />
          <span>Profile</span>
        </Link>
      </nav>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={drawerRef}
        onClick={(e) => {
          if (e.target === drawerRef.current) closeMobileDrawer();
        }}
        className="w-72 max-w-[85vw] h-full max-h-full m-0 bg-surface border-r border-border shadow-[var(--ov-shadow-modal)]"
      >
        <div className="p-space-5 flex flex-col justify-between h-full">
          <div className="flex flex-col gap-space-6">
            <div className="flex items-center justify-between">
              <OpenVoiceLogo variant="horizontal-light" size={26} />
              <button
                type="button"
                onClick={closeMobileDrawer}
                aria-label="Close navigation menu"
                className="w-8 h-8 inline-flex items-center justify-center rounded-sm hover:bg-surface-secondary cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-space-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-label={item.label}
                    onClick={closeMobileDrawer}
                    className={cn(
                      "flex items-center justify-between h-11 px-space-3 rounded-md font-label text-label-lg",
                      active
                        ? "bg-brand-primary text-on-brand-primary"
                        : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
                    )}
                  >
                    <span className="flex items-center gap-space-3">
                      <Icon className="w-5 h-5" strokeWidth={1.75} />
                      <span>{item.label}</span>
                    </span>
                    {item.showUnread && unreadCount > 0 && (
                      <span className="w-2.5 h-2.5 rounded-full bg-brand-accent" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
          <button
            type="button"
            onClick={() => {
              closeMobileDrawer();
              handleLogout();
            }}
            className="flex items-center gap-space-3 h-11 px-space-3 rounded-md text-text-secondary hover:bg-surface-secondary font-label text-label-lg cursor-pointer"
          >
            <LogOut className="w-5 h-5" strokeWidth={1.75} />
            <span>Log out</span>
          </button>
        </div>
      </dialog>
    </div>
  );
}
