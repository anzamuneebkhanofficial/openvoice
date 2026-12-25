"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LuArrowLeft as ArrowLeft,
} from "react-icons/lu";
import { cn } from "@/lib/formatters";
import OpenVoiceLogo from "@/components/brand/OpenVoiceLogo";

const SETTINGS_NAV = [
  { href: "/settings/account", label: "Account" },
  { href: "/settings/security", label: "Security & sessions" },
  { href: "/settings/privacy", label: "Privacy" },
  { href: "/settings/blocked", label: "Blocked accounts" },
  { href: "/settings/profile", label: "Edit profile" },
  { href: "/settings/delete-account", label: "Delete account", danger: true },
];

export default function SettingsShell({ children }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background text-text-primary">
      {/* Desktop Left Settings Nav */}
      <aside className="hidden md:flex flex-col bg-surface border-r border-border h-screen sticky top-0 w-[256px] p-space-4 shrink-0 gap-space-6">
        <Link
          href="/home"
          className="inline-flex items-center gap-space-2 px-space-2 pt-space-1 text-text-primary hover:opacity-80"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          <OpenVoiceLogo variant="horizontal-light" size={24} />
        </Link>

        <nav aria-label="Settings navigation" className="flex flex-col gap-space-1">
          {SETTINGS_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "h-10 px-space-3 rounded-md flex items-center font-label text-label-lg transition-colors",
                  item.danger && "mt-space-4",
                  active
                    ? item.danger
                      ? "bg-danger text-on-danger"
                      : "bg-brand-primary text-on-brand-primary"
                    : item.danger
                    ? "text-danger hover:bg-danger-surface"
                    : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Header + Scrollable Sub-Nav */}
      <div className="md:hidden sticky top-0 z-30 bg-surface border-b border-border">
        <div className="h-14 px-space-4 flex items-center justify-between">
          <Link
            href="/home"
            className="inline-flex items-center gap-space-2 font-label text-label-lg text-text-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </Link>
          <span className="font-headline text-title-md text-text-primary">
            Settings
          </span>
          <span className="w-10" aria-hidden="true" />
        </div>
        <nav
          aria-label="Settings navigation"
          className="flex items-center gap-space-2 px-space-4 pb-space-3 overflow-x-auto no-scrollbar"
        >
          {SETTINGS_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-space-3 py-space-1.5 rounded-full font-label text-label-sm whitespace-nowrap border",
                  active
                    ? item.danger
                      ? "bg-danger text-on-danger border-transparent"
                      : "bg-brand-primary text-on-brand-primary border-transparent"
                    : item.danger
                    ? "bg-surface text-danger border-danger/40"
                    : "bg-surface text-text-secondary border-border"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main Settings Content */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 min-w-0 px-space-4 md:px-space-8 py-space-8 flex justify-center md:justify-start"
      >
        <div className="w-full max-w-2xl flex flex-col gap-space-6">
          {children}
        </div>
      </main>
    </div>
  );
}
