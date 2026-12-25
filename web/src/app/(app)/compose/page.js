"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { LuX as X } from "react-icons/lu";
import { postsApi } from "@/lib/api";
import OpinionComposerForm from "@/components/opinions/OpinionComposerForm";

function ComposeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const { data: existingPost = null } = useQuery({
    queryKey: ["post-edit", editId],
    queryFn: () => postsApi.getById(editId),
    enabled: Boolean(editId),
  });

  return (
    <div className="min-h-screen flex flex-col bg-background text-text-primary">
      <header className="sticky top-0 z-30 h-16 bg-surface border-b border-border px-space-4 md:px-space-6 flex items-center justify-between">
        <Link
          href="/home"
          className="inline-flex items-center gap-space-1.5 font-label text-label-lg text-text-secondary hover:text-text-primary"
        >
          <X className="w-5 h-5" strokeWidth={1.75} />
          <span>Cancel</span>
        </Link>
        <h1 className="font-headline text-title-md text-text-primary">
          {existingPost ? "Edit opinion" : "Create opinion"}
        </h1>
        <button
          form="compose-form"
          type="submit"
          className="h-9 px-space-4 rounded-md bg-brand-primary text-on-brand-primary hover:bg-brand-primary-hover font-label text-label-md cursor-pointer"
        >
          {existingPost ? "Save" : "Publish"}
        </button>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-2xl mx-auto w-full px-space-4 py-space-6 md:py-space-10"
      >
        <div className="bg-surface border border-border rounded-xl p-space-6 md:p-space-8">
          <OpinionComposerForm
            initialPost={existingPost}
            onCancel={() => router.back()}
            onSuccess={(saved) => {
              router.push(saved?.id ? `/posts/${saved.id}` : "/home");
            }}
          />
        </div>
      </main>
    </div>
  );
}

export default function ComposePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <ComposeContent />
    </Suspense>
  );
}
