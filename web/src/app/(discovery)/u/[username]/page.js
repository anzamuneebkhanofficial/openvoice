import { Suspense } from "react";
import ProfileView from "@/components/profile/ProfileView";
import { FeedSkeleton, ProfileSkeleton } from "@/components/ui/Skeleton";

async function PublicProfileContent({ params }) {
  const { username } = await params;
  return <ProfileView username={username} />;
}

export default function PublicProfilePage({ params }) {
  return (
    <div className="max-w-3xl mx-auto w-full px-space-4 md:px-space-6 py-space-8">
      <Suspense
        fallback={
          <div className="flex flex-col gap-space-6">
            <ProfileSkeleton />
            <FeedSkeleton count={2} />
          </div>
        }
      >
        <PublicProfileContent params={params} />
      </Suspense>
    </div>
  );
}
