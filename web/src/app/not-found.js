import Link from "next/link";
import OpenVoiceLogo from "@/components/brand/OpenVoiceLogo";

export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen flex flex-col items-center justify-center bg-background text-text-primary p-space-6 text-center gap-space-5"
    >
      <OpenVoiceLogo variant="horizontal-light" size={32} />
      <div className="flex flex-col gap-space-2 max-w-md">
        <h1 className="font-headline text-headline-lg text-text-primary">
          Page not found
        </h1>
        <p className="font-body text-body-md text-text-secondary">
          The page you are looking for does not exist or may have moved.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-space-3">
        <Link
          href="/"
          className="h-10 px-space-5 inline-flex items-center rounded-md bg-brand-primary text-on-brand-primary hover:bg-brand-primary-hover font-label text-label-md"
        >
          Go to home
        </Link>
        <Link
          href="/explore"
          className="h-10 px-space-5 inline-flex items-center rounded-md border border-border bg-surface hover:bg-surface-secondary font-label text-label-md text-text-primary"
        >
          Browse discussions
        </Link>
      </div>
    </main>
  );
}
