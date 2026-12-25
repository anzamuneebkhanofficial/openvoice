"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LuUsers as Users,
} from "react-icons/lu";
import AppShell from "@/components/layout/AppShell";
import Tabs from "@/components/ui/Tabs";
import InfiniteOpinionFeed from "@/components/opinions/InfiniteOpinionFeed";

export default function FollowingFeedPage() {
  const [sort, setSort] = useState("latest");

  return (
    <AppShell>
      <header className="flex flex-wrap items-center justify-between gap-space-4">
        <div>
          <h1 className="font-headline text-headline-md text-text-primary">
            Following Feed
          </h1>
          <p className="font-body text-body-sm text-text-secondary mt-space-1">
            Recent public opinions from contributors you follow.
          </p>
        </div>
        <Tabs
          ariaLabel="Sort following feed"
          value={sort}
          onChange={setSort}
          items={[
            { value: "latest", label: "Latest" },
            { value: "trending", label: "Trending" },
          ]}
        />
      </header>

      <InfiniteOpinionFeed
        scope="following"
        sort={sort}
        limit={5}
        emptyTitle="Your Following feed is quiet"
        emptyDescription="Follow public contributors in Explore to see their opinions here."
        emptyAction={
          <Link
            href="/explore"
            className="inline-flex items-center justify-center gap-space-2 h-10 px-space-5 rounded-md bg-brand-primary text-on-brand-primary font-label text-label-md"
          >
            <Users className="w-4 h-4" />
            <span>Discover Contributors</span>
          </Link>
        }
      />
    </AppShell>
  );
}
