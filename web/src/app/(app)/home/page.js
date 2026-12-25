"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/useAuthStore";
import AppShell from "@/components/layout/AppShell";
import Avatar from "@/components/ui/Avatar";
import Tabs from "@/components/ui/Tabs";
import InfiniteOpinionFeed from "@/components/opinions/InfiniteOpinionFeed";

export default function HomeFeedPage() {
  const [sort, setSort] = useState("latest");
  const currentUser = useAuthStore((s) => s.user);

  return (
    <AppShell>
      <header className="flex flex-wrap items-center justify-between gap-space-4">
        <h1 className="font-headline text-headline-md text-text-primary">
          Home Feed
        </h1>
        <Tabs
          ariaLabel="Sort home feed"
          value={sort}
          onChange={setSort}
          items={[
            { value: "latest", label: "Latest" },
            { value: "trending", label: "Trending" },
          ]}
        />
      </header>

      <Link
        href="/compose"
        className="bg-surface border border-border rounded-lg p-space-4 flex items-center justify-between gap-space-3 hover:border-brand-primary transition-colors"
      >
        <div className="flex items-center gap-space-3 min-w-0">
          <Avatar
            username={currentUser?.username || "OV"}
            displayName={currentUser?.displayName || ""}
            seed={currentUser?.avatarSeed || "ov"}
            size="sm"
          />
          <span className="font-body text-body-md text-text-secondary truncate">
            Share an opinion with the community…
          </span>
        </div>
        <span className="h-9 px-space-4 rounded-md bg-brand-primary text-on-brand-primary inline-flex items-center font-label text-label-md shrink-0">
          Compose
        </span>
      </Link>

      <InfiniteOpinionFeed scope="home" sort={sort} limit={5} />
    </AppShell>
  );
}
