"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CATEGORIES } from "@/lib/constants";
import { postsApi } from "@/lib/api";
import Tabs from "@/components/ui/Tabs";
import OpinionCard from "@/components/opinions/OpinionCard";
import InfiniteOpinionFeed from "@/components/opinions/InfiniteOpinionFeed";

export default function ExplorePage() {
  const [sort, setSort] = useState("trending");

  const { data: featuredPage, refetch: refetchFeatured } = useQuery({
    queryKey: ["featured-post"],
    queryFn: () => postsApi.list({ sort: "trending", limit: 1, scope: "explore" }),
  });

  const featuredPost = featuredPage?.items?.[0] || null;

  return (
    <div className="max-w-5xl mx-auto w-full px-space-4 md:px-space-6 py-space-8 flex flex-col gap-space-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-space-4">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-text-primary">
            Explore Public Opinions
          </h1>
          <p className="font-body text-body-md text-text-secondary mt-space-1">
            Browse open discussions without an account. Sign in to vote, comment, or
            follow.
          </p>
        </div>

        <Tabs
          ariaLabel="Sort opinions"
          value={sort}
          onChange={setSort}
          items={[
            { value: "trending", label: "Trending" },
            { value: "latest", label: "Latest" },
          ]}
        />
      </header>

      <nav
        aria-label="Category filters"
        className="flex items-center gap-space-2 overflow-x-auto no-scrollbar pb-space-1"
      >
        <Link
          href="/explore"
          className="px-space-4 py-space-2 rounded-full bg-brand-primary text-on-brand-primary font-label text-label-md whitespace-nowrap"
        >
          All Categories
        </Link>
        {CATEGORIES.map((category) => (
          <Link
            key={category.slug}
            href={`/categories/${category.slug}`}
            className="px-space-4 py-space-2 rounded-full bg-surface border border-border text-text-primary hover:bg-surface-secondary font-label text-label-md whitespace-nowrap transition-colors"
          >
            {category.name}
          </Link>
        ))}
      </nav>

      {featuredPost && (
        <section aria-label="Featured discussion">
          <OpinionCard
            post={featuredPost}
            featured
            onMutated={() => refetchFeatured()}
          />
        </section>
      )}

      <section aria-label="Public opinions feed" className="flex flex-col gap-space-4">
        <h2 className="font-title text-title-md text-text-primary">
          {sort === "trending" ? "Trending discussions" : "Latest opinions"}
        </h2>
        <InfiniteOpinionFeed scope="explore" sort={sort} limit={5} />
      </section>
    </div>
  );
}
