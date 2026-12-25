import Link from "next/link";

export const metadata = {
  title: "How It Works",
};

const JOURNEY_STEPS = [
  {
    num: "1",
    title: "Browse public content without an account",
    description:
      "Visit Explore, Category Feeds, or Search to read public opinions, vote percentages, and comment threads freely.",
  },
  {
    num: "2",
    title: "Create a pseudonymous account",
    description:
      "Choose a unique handle and password—no email, phone number, or real name—and save your one-time recovery code.",
  },
  {
    num: "3",
    title: "Publish an opinion",
    description:
      "Use the Opinion Composer to write a title, body, category, and language, then publish directly to the public feed.",
  },
  {
    num: "4",
    title: "Receive public comments & reply to others",
    description:
      "Engage in structured, nested public discussions on any opinion post.",
  },
  {
    num: "5",
    title: "Agree or Disagree with an opinion",
    description:
      "Cast a single clear stance vote. Change or remove your vote at any time and watch live percentages update.",
  },
  {
    num: "6",
    title: "Follow interesting public profiles",
    description:
      "Follow contributors directly—or send a follow request when approval is enabled—to curate your Following feed.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="max-w-4xl mx-auto w-full px-space-4 md:px-space-6 py-space-12 md:py-space-16 flex flex-col gap-space-10">
      <header>
        <p className="font-label text-label-md text-text-secondary mb-space-2">
          Step-by-Step Journey
        </p>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-text-primary">
          How OpenVoice Works
        </h1>
        <p className="font-body text-body-lg text-text-secondary mt-space-3 max-w-prose">
          From reading public debates as a visitor to publishing your own opinions and
          following pseudonymous contributors.
        </p>
      </header>

      <ol className="flex flex-col gap-space-4">
        {JOURNEY_STEPS.map((step) => (
          <li
            key={step.num}
            className="bg-surface border border-border rounded-lg p-space-6 flex items-start gap-space-4"
          >
            <span className="w-9 h-9 shrink-0 rounded-full bg-brand-primary text-on-brand-primary flex items-center justify-center font-label text-label-md tabular-nums">
              {step.num}
            </span>
            <div>
              <h2 className="font-title text-title-md text-text-primary">
                {step.title}
              </h2>
              <p className="font-body text-body-sm text-text-secondary mt-space-1">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap gap-space-3">
        <Link
          href="/register"
          className="inline-flex items-center justify-center h-11 px-space-6 rounded-md bg-brand-primary text-on-brand-primary hover:bg-brand-primary-hover font-label text-label-lg"
        >
          Create account
        </Link>
        <Link
          href="/explore"
          className="inline-flex items-center justify-center h-11 px-space-6 rounded-md border border-border bg-surface hover:bg-surface-secondary text-text-primary font-label text-label-lg"
        >
          Explore Opinions
        </Link>
      </div>
    </div>
  );
}
