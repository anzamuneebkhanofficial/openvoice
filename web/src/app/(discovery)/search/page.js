"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  LuSearch as Search,
} from "react-icons/lu";
import { CATEGORIES } from "@/lib/constants";
import { searchApi } from "@/lib/api";
import Tabs from "@/components/ui/Tabs";
import Avatar from "@/components/ui/Avatar";
import OpinionCard from "@/components/opinions/OpinionCard";
import EmptyState from "@/components/ui/EmptyState";
import { FeedSkeleton } from "@/components/ui/Skeleton";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const initialType = searchParams.get("type") === "users" ? "users" : "opinions";
  const initialCategory = searchParams.get("category") || "";

  const [inputValue, setInputValue] = useState(initialQ);
  const [query, setQuery] = useState(initialQ);
  const [tab, setTab] = useState(initialType);
  const [category, setCategory] = useState(initialCategory);

  useEffect(() => {
    setInputValue(initialQ);
    setQuery(initialQ);
  }, [initialQ]);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["search", query, tab, category],
    queryFn: () => searchApi.query({ q: query, type: tab, category }),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    setQuery(trimmed);
    const params = new URLSearchParams();
    if (trimmed) params.set("q", trimmed);
    if (tab !== "opinions") params.set("type", tab);
    if (category) params.set("category", category);
    router.replace(`/search${params.toString() ? `?${params}` : ""}`);
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-space-4 md:px-space-6 py-space-8 flex flex-col gap-space-6">
      <header className="flex flex-col gap-space-4">
        <h1 className="font-headline text-headline-md text-text-primary">
          Search OpenVoice
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-space-3">
          <div className="relative flex-1 flex items-center">
            <Search
              className="w-4 h-4 text-text-secondary absolute left-3 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search public opinions or @usernames…"
              aria-label="Search query"
              className="w-full h-11 pl-10 pr-space-4 rounded-md bg-surface border border-border text-body-md text-text-primary outline-none focus:border-brand-primary"
            />
          </div>
          <button
            type="submit"
            className="h-11 px-space-5 rounded-md bg-brand-primary text-on-brand-primary hover:bg-brand-primary-hover font-label text-label-lg cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-space-3">
          <Tabs
            ariaLabel="Search result type"
            value={tab}
            onChange={(val) => setTab(val)}
            items={[
              { value: "opinions", label: "Opinions" },
              { value: "users", label: "Users" },
            ]}
          />

          {tab === "opinions" && (
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 px-space-3 rounded-md bg-surface border border-border font-label text-label-md text-text-primary outline-none focus:border-brand-primary"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </header>

      {isLoading ? (
        <FeedSkeleton count={2} />
      ) : tab === "users" ? (
        data?.users?.length > 0 ? (
          <div className="flex flex-col gap-space-3">
            {data.users.map((user) => (
              <Link
                key={user.id}
                href={`/u/${user.username}`}
                className="bg-surface border border-border rounded-lg p-space-5 flex items-center justify-between gap-space-4 hover:border-brand-primary transition-colors"
              >
                <div className="flex items-center gap-space-3 min-w-0">
                  <Avatar
                    username={user.username}
                    displayName={user.displayName}
                    seed={user.avatarSeed}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="font-label text-label-lg text-text-primary truncate">
                      @{user.username}
                    </p>
                    {user.displayName && (
                      <p className="font-body text-body-sm text-text-secondary truncate">
                        {user.displayName}
                      </p>
                    )}
                    {user.bio && (
                      <p className="font-body text-body-sm text-text-secondary line-clamp-1 mt-0.5">
                        {user.bio}
                      </p>
                    )}
                  </div>
                </div>
                <span className="h-9 px-space-3 inline-flex items-center rounded-sm border border-border font-label text-label-sm text-text-primary shrink-0">
                  View Profile
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Search}
            title="No users matched your search"
            description="Try a different pseudonymous handle or browse Explore."
          />
        )
      ) : data?.opinions?.length > 0 ? (
        <div className="flex flex-col gap-space-4">
          {data.opinions.map((post) => (
            <OpinionCard key={post.id} post={post} onMutated={() => refetch()} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Search}
          title="No opinions found"
          description="Try fewer keywords or clear the category filter."
          action={
            <button
              type="button"
              onClick={() => {
                setInputValue("");
                setQuery("");
                setCategory("");
                router.replace("/search");
              }}
              className="h-10 px-space-4 rounded-md border border-border bg-surface hover:bg-surface-secondary font-label text-label-md text-text-primary cursor-pointer"
            >
              Clear Filters
            </button>
          }
        />
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto w-full px-space-4 md:px-space-6 py-space-8">
          <FeedSkeleton count={2} />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
