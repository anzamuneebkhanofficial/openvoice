"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { CATEGORIES, getCategoryBySlug } from "@/lib/constants";
import CategoryIcon from "@/components/ui/CategoryIcon";
import Tabs from "@/components/ui/Tabs";
import InfiniteOpinionFeed from "@/components/opinions/InfiniteOpinionFeed";
import { FeedSkeleton } from "@/components/ui/Skeleton";

function CategoryFeedClient({ params }) {
  const { slug } = use(params);
  const [sort, setSort] = useState("trending");
  const category = getCategoryBySlug(slug) || {
    slug,
    name: slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
    description: "Public opinions and community discussions in this category.",
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-space-4 md:px-space-6 py-space-8 flex flex-col gap-space-6">
      <header className="bg-surface border border-border rounded-xl p-space-6 flex flex-col md:flex-row md:items-center justify-between gap-space-4">
        <div className="flex items-start gap-space-4">
          <div className="w-12 h-12 rounded-lg bg-surface-secondary border border-border flex items-center justify-center shrink-0">
            <CategoryIcon name={category.slug} className="w-6 h-6 text-text-primary" />
          </div>
          <div>
            <p className="font-label text-label-sm text-text-secondary">Category Feed</p>
            <h1 className="font-headline text-headline-md text-text-primary">
              {category.name}
            </h1>
            <p className="font-body text-body-sm text-text-secondary mt-space-1 max-w-prose">
              {category.description}
            </p>
          </div>
        </div>

        <Tabs
          ariaLabel="Sort category feed"
          value={sort}
          onChange={setSort}
          items={[
            { value: "trending", label: "Trending" },
            { value: "latest", label: "Latest" },
          ]}
        />
      </header>

      <nav
        aria-label="Browse categories"
        className="flex items-center gap-space-2 overflow-x-auto no-scrollbar pb-space-1"
      >
        <Link
          href="/explore"
          className="px-space-4 py-space-2 rounded-full bg-surface border border-border text-text-primary hover:bg-surface-secondary font-label text-label-md whitespace-nowrap"
        >
          All Categories
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={`/categories/${c.slug}`}
            className={`px-space-4 py-space-2 rounded-full font-label text-label-md whitespace-nowrap transition-colors ${
              c.slug === slug
                ? "bg-brand-primary text-on-brand-primary"
                : "bg-surface border border-border text-text-primary hover:bg-surface-secondary"
            }`}
          >
            {c.name}
          </Link>
        ))}
      </nav>

      <InfiniteOpinionFeed
        scope="category"
        category={slug}
        sort={sort}
        limit={5}
        emptyTitle={`No opinions in ${category.name} yet`}
        emptyDescription="Be the first to share a reasoned perspective on this topic."
        emptyAction={
          <Link
            href="/compose"
            className="inline-flex items-center justify-center h-10 px-space-5 rounded-md bg-brand-primary text-on-brand-primary font-label text-label-md"
          >
            Create opinion
          </Link>
        }
      />
    </div>
  );
}

export default function CategoryFeedPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto w-full px-space-4 md:px-space-6 py-space-8">
          <FeedSkeleton count={3} />
        </div>
      }
    >
      <CategoryFeedClient params={params} />
    </Suspense>
  );
}
