import Link from "next/link";

export const metadata = {
  title: "About OpenVoice",
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto w-full px-space-4 md:px-space-6 py-space-12 flex flex-col gap-space-8">
      <section className="flex flex-col gap-space-4 border-b border-border pb-space-10">
        <p className="font-label text-label-md text-text-secondary">About OpenVoice</p>
        <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-text-primary text-balance">
          A public forum for opinions and discussion.
        </h1>
        <p className="font-body text-body-lg text-text-secondary max-w-prose">
          OpenVoice lets people publish opinions under a username, vote Agree or
          Disagree, and discuss posts with threaded replies. Anyone can read public posts.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-space-8">
        <div className="flex flex-col gap-space-3">
          <h2 className="font-title text-title-lg text-text-primary">
            Built for public discussion
          </h2>
          <p className="font-body text-body-md text-text-secondary">
            OpenVoice keeps discussion focused on posted ideas. Accounts use usernames
            and do not require email addresses or phone numbers.
          </p>
        </div>
        <div className="flex flex-col gap-space-3">
          <h2 className="font-title text-title-lg text-text-primary">Read before you join</h2>
          <p className="font-body text-body-md text-text-secondary">
            Public posts, category pages, search, and comments are available without an
            account. Create one when you want to post, vote, comment, or follow.
          </p>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-xl p-space-8 flex flex-col gap-space-6">
        <h2 className="font-headline text-headline-md text-text-primary">
          Product principles
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-6">
          <div>
            <h3 className="font-title text-title-md text-text-primary mb-space-1">
              Pseudonymous participation
            </h3>
            <p className="font-body text-body-sm text-text-secondary">
              Accounts use usernames. Public posts and comments are shown under that
              username.
            </p>
          </div>
          <div>
            <h3 className="font-title text-title-md text-text-primary mb-space-1">
              Data minimization
            </h3>
            <p className="font-body text-body-sm text-text-secondary">
              Registration asks for a username and password. Email and phone numbers are
              not required.
            </p>
          </div>
          <div>
            <h3 className="font-title text-title-md text-text-primary mb-space-1">
              Clear public stances
            </h3>
            <p className="font-body text-body-sm text-text-secondary">
              Agree and Disagree totals are shown with labels and percentages.
            </p>
          </div>
          <div>
            <h3 className="font-title text-title-md text-text-primary mb-space-1">
              Community guidelines
            </h3>
            <p className="font-body text-body-sm text-text-secondary">
              The guidelines explain expected conduct. Report a post or comment if it
              needs review.
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-space-4">
        <Link
          href="/explore"
          className="inline-flex items-center justify-center h-11 px-space-5 rounded-md bg-brand-primary text-on-brand-primary hover:bg-brand-primary-hover font-label text-label-lg"
        >
          Browse public discussions
        </Link>
        <Link
          href="/how-it-works"
          className="inline-flex items-center justify-center h-11 px-space-5 rounded-md border border-border bg-surface hover:bg-surface-secondary text-text-primary font-label text-label-lg"
        >
          How it works
        </Link>
      </div>
    </div>
  );
}
