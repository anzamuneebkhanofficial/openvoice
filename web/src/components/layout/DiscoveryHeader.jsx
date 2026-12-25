"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { LuSearch as Search } from "react-icons/lu";
import { useAuthStore } from "@/stores/useAuthStore";
import { searchApi } from "@/lib/api";
import OpenVoiceLogo from "@/components/brand/OpenVoiceLogo";
import PublicMobileMenu from "@/components/layout/PublicMobileMenu";

export default function DiscoveryHeader() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const term = query.trim();

  useEffect(() => {
    const handleClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const { data: postResults } = useQuery({
    queryKey: ["suggest-posts", term],
    queryFn: () => searchApi.query({ q: term, type: "opinions" }),
    enabled: open && term.length >= 2,
  });

  const { data: userResults } = useQuery({
    queryKey: ["suggest-users", term],
    queryFn: () => searchApi.query({ q: term, type: "users" }),
    enabled: open && term.length >= 2,
  });

  const matchedPosts = postResults?.opinions?.slice(0, 3) || [];
  const matchedUsers = userResults?.users?.slice(0, 3) || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    setOpen(false);
    router.push(term ? `/search?q=${encodeURIComponent(term)}` : "/search");
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-surface border-b border-border">
      <div className="max-w-6xl mx-auto h-full px-space-4 md:px-space-6 flex items-center justify-between gap-space-2 sm:gap-space-4">
        <Link href={isAuthenticated ? "/home" : "/"} className="shrink-0">
          <OpenVoiceLogo variant="horizontal-light" size={28} />
        </Link>

        <nav
          aria-label="Primary public navigation"
          className="hidden lg:flex items-center gap-space-5"
        >
          <Link href="/about" className="font-label text-label-md text-text-secondary hover:text-text-primary">
            About
          </Link>
          <Link href="/how-it-works" className="font-label text-label-md text-text-secondary hover:text-text-primary">
            How it works
          </Link>
          <Link href="/explore" className="font-label text-label-md text-text-secondary hover:text-text-primary">
            Explore
          </Link>
          <Link href="/privacy-and-security" className="font-label text-label-md text-text-secondary hover:text-text-primary">
            Privacy
          </Link>
        </nav>

        <div ref={boxRef} className="hidden sm:block flex-1 max-w-md relative">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Search
              className="w-4 h-4 text-text-secondary absolute left-3 pointer-events-none"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              placeholder="Search opinions or @usernames…"
              aria-label="Search opinions or usernames"
              className="w-full h-10 pl-10 pr-space-4 rounded-md bg-background border border-border text-body-sm text-text-primary placeholder:text-text-secondary focus:border-brand-primary outline-none"
            />
          </form>

          {open && term.length >= 2 && (matchedPosts.length > 0 || matchedUsers.length > 0) && (
            <div className="absolute top-full mt-1 inset-x-0 bg-surface border border-border rounded-md shadow-[var(--ov-shadow-sm)] py-space-2 z-40">
              {matchedUsers.length > 0 && (
                <div className="px-space-3 pb-space-1">
                  <p className="font-label text-label-sm text-text-secondary mb-space-1">
                    Users
                  </p>
                  {matchedUsers.map((u) => (
                    <Link
                      key={u.id}
                      href={`/u/${u.username}`}
                      onClick={() => setOpen(false)}
                      className="block py-space-1.5 px-space-2 rounded-sm hover:bg-surface-secondary font-label text-label-md text-text-primary"
                    >
                      @{u.username}
                    </Link>
                  ))}
                </div>
              )}
              {matchedPosts.length > 0 && (
                <div className="px-space-3 pt-space-1 border-t border-border first:border-t-0">
                  <p className="font-label text-label-sm text-text-secondary mb-space-1">
                    Opinions
                  </p>
                  {matchedPosts.map((p) => (
                    <Link
                      key={p.id}
                      href={`/posts/${p.id}`}
                      onClick={() => setOpen(false)}
                      className="block py-space-1.5 px-space-2 rounded-sm hover:bg-surface-secondary font-label text-label-md text-text-primary truncate"
                    >
                      {p.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-space-1 sm:gap-space-2 shrink-0">
          <Link
            href="/search"
            aria-label="Search"
            className="lg:hidden w-11 h-11 inline-flex items-center justify-center rounded-sm text-text-primary hover:bg-surface-secondary"
          >
            <Search className="w-5 h-5" strokeWidth={1.75} />
          </Link>

          <PublicMobileMenu isAuthenticated={isAuthenticated} className="lg:hidden" />

          <div className="hidden lg:flex items-center gap-space-2 shrink-0">
            {isAuthenticated ? (
            <Link
              href="/home"
              className="inline-flex items-center justify-center h-10 px-space-4 rounded-md bg-brand-primary text-on-brand-primary hover:bg-brand-primary-hover font-label text-label-md"
            >
              Home Feed
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center justify-center h-11 px-space-2 sm:px-space-4 rounded-md border border-border bg-surface text-text-primary hover:bg-surface-secondary font-label text-label-md"
              >
                <span className="sm:hidden">Sign in</span>
                <span className="hidden sm:inline">Sign in</span>
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center h-11 px-space-2 sm:px-space-4 rounded-md bg-brand-primary text-on-brand-primary hover:bg-brand-primary-hover font-label text-label-md"
              >
                <span className="sm:hidden">Sign up</span>
                <span className="hidden sm:inline">Create account</span>
              </Link>
            </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
