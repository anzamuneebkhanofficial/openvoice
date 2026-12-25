import Link from "next/link";
import {
  LuArrowRight as ArrowRight,
  LuBookOpen as BookOpen,
  LuIdCard as IdCard,
  LuMessageSquareText as MessageSquareText,
  LuScale as Scale,
  LuShieldCheck as ShieldCheck,
} from "react-icons/lu";
import { CATEGORIES } from "@/lib/constants";
import CategoryIcon from "@/components/ui/CategoryIcon";
import HeroDemoCard from "@/components/marketing/HeroDemoCard";

const PRINCIPLES = [
  {
    icon: IdCard,
    title: "Pseudonymous accounts",
    description:
      "Choose a public username. Posts and comments appear under that name.",
  },
  {
    icon: MessageSquareText,
    title: "Public discussions",
    description:
      "Anyone can read posts and comments. Replies stay connected to the comment they answer.",
  },
  {
    icon: Scale,
    title: "Agree & Disagree",
    description:
      "Vote Agree or Disagree. See totals and percentages update as people respond.",
  },
  {
    icon: BookOpen,
    title: "Community guidelines",
    description:
      "Published rules explain how to take part and report posts or comments for review.",
  },
  {
    icon: ShieldCheck,
    title: "No email or phone required",
    description:
      "Create an account with a username and password. No contact details are needed.",
  },
];

const STEPS = [
  {
    num: "1",
    title: "Create a pseudonymous account",
    description:
      "Choose a username and password. Save the one-time recovery code before you continue.",
  },
  {
    num: "2",
    title: "Publish an opinion",
    description:
      "Write a title and post, choose a topic, and publish it to the public feed.",
  },
  {
    num: "3",
    title: "Reply to a comment",
    description:
      "Comment on a post or reply to a specific comment.",
  },
  {
    num: "4",
    title: "Vote on opinions",
    description:
      "Vote Agree or Disagree and see the totals update.",
  },
];

export default function LandingPage() {
  return (
    <>
      <section className="ov-hero-gradient min-h-[calc(100svh-16rem)] border-b border-border flex items-center">
        <div className="max-w-6xl mx-auto px-space-4 md:px-space-6 py-space-8 md:py-space-12 grid grid-cols-1 lg:grid-cols-12 gap-space-8 items-center">
          <div className="lg:col-span-6 flex flex-col gap-space-6">
            <div className="inline-flex items-center gap-space-2 self-start px-space-3 py-space-1 rounded-full bg-surface border border-border">
              <span className="w-2 h-2 rounded-full bg-brand-accent" />
              <span className="font-label text-label-sm text-text-primary">
                {CATEGORIES.length} discussion topics
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-text-primary text-balance">
              A public forum for your opinions
            </h1>

            <p className="font-body text-body-lg text-text-secondary max-w-prose">
              Browse {CATEGORIES.length} topics without signing in. Create an account to
              post, vote, comment, or reply.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-space-3 pt-space-2">
              <Link
                href="/explore"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-space-2 h-12 px-space-6 rounded-md bg-brand-primary text-on-brand-primary hover:bg-brand-primary-hover font-label text-label-lg transition-colors"
              >
                <span>Browse discussions</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center h-12 px-space-6 rounded-md bg-surface border border-border text-text-primary hover:bg-surface-secondary font-label text-label-lg transition-colors"
              >
                Create an account
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroDemoCard />
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-space-4 md:px-space-6 py-space-12 border-b border-border">
        <div className="max-w-2xl mb-space-10">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-text-primary mb-space-3">
            Discussion features
          </h2>
          <p className="font-body text-body-lg text-text-secondary">
            Read opinions, see how people vote, and follow the replies.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-space-6">
          {PRINCIPLES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex flex-col gap-space-2">
                <Icon className="w-6 h-6 text-text-primary" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="font-title text-title-md text-text-primary">
                  {item.title}
                </h3>
                <p className="font-body text-body-sm text-text-secondary">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-space-4 md:px-space-6 py-space-12 border-b border-border">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-4 mb-space-10">
          <div>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-text-primary">
              How OpenVoice works
            </h2>
            <p className="font-body text-body-md text-text-secondary mt-space-2">
              Browse first. Create an account when you are ready to post or reply.
            </p>
          </div>
          <Link
            href="/how-it-works"
            className="font-label text-label-lg text-text-primary underline underline-offset-4 hover:text-brand-primary-hover"
          >
            How it works →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-6">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="bg-surface border border-border rounded-lg p-space-6 flex flex-col gap-space-3"
            >
              <span className="w-8 h-8 rounded-full bg-surface-secondary border border-border flex items-center justify-center font-label text-label-md text-text-primary tabular-nums">
                {step.num}
              </span>
              <h3 className="font-title text-title-md text-text-primary">
                {step.title}
              </h3>
              <p className="font-body text-body-sm text-text-secondary">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-space-4 md:px-space-6 py-space-12 border-b border-border">
        <div className="mb-space-8">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-text-primary mb-space-2">
            Browse topics
          </h2>
          <p className="font-body text-body-md text-text-secondary">
            Read public discussions by category.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-space-3">
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="p-space-4 rounded-lg bg-surface border border-border hover:border-brand-primary transition-colors flex flex-col gap-space-2"
            >
              <CategoryIcon name={category.slug} className="w-5 h-5 text-text-primary" />
              <span className="font-label text-label-lg text-text-primary">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-space-4 md:px-space-6 py-space-12 grid grid-cols-1 lg:grid-cols-12 gap-space-8 border-b border-border">
        <div className="lg:col-span-5 flex flex-col gap-space-4">
          <h2 className="font-headline text-headline-md text-text-primary">
            Your account and privacy
          </h2>
          <p className="font-body text-body-md text-text-secondary">
            Registration requires a username and password. You do not need to provide a
            real name, email address, or phone number.
          </p>
          <p className="font-body text-body-sm text-text-secondary">
            Your username and posts are public. Do not include information you want to
            keep private; public content can be copied or shared.
          </p>
          <Link
            href="/privacy-and-security"
            className="font-label text-label-lg text-text-primary underline underline-offset-4 self-start"
          >
            Read about privacy and security →
          </Link>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-space-3">
          <h2 className="font-headline text-headline-md text-text-primary mb-space-2">
            Frequently asked questions
          </h2>
          <details className="bg-surface border border-border rounded-lg p-space-4" open>
            <summary className="font-title text-title-md text-text-primary cursor-pointer">
              How do I recover my account without an email address?
            </summary>
            <p className="font-body text-body-sm text-text-secondary mt-space-2">
              Immediately after registration, OpenVoice generates a one-time recovery
              code. Store it securely; you can use it later to reset your password.
            </p>
          </details>
          <details className="bg-surface border border-border rounded-lg p-space-4">
            <summary className="font-title text-title-md text-text-primary cursor-pointer">
              Can I read discussions without creating an account?
            </summary>
            <p className="font-body text-body-sm text-text-secondary mt-space-2">
              Yes. Public feeds, category pages, search, and post discussions are open to
              read without logging in. An account is only needed to publish, vote,
              comment, or follow.
            </p>
          </details>
          <details className="bg-surface border border-border rounded-lg p-space-4">
            <summary className="font-title text-title-md text-text-primary cursor-pointer">
              Does OpenVoice have private messages?
            </summary>
            <p className="font-body text-body-sm text-text-secondary mt-space-2">
              No. OpenVoice has public posts and discussions. It does not have direct
              messages, group chats, or contact syncing.
            </p>
          </details>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-space-4 md:px-space-6 py-space-12">
        <div className="bg-brand-dark text-on-brand-dark rounded-2xl p-space-8 md:p-space-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-space-6">
          <div className="max-w-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-brand-dark mb-space-2">
              Join a public discussion.
            </h2>
            <p className="font-body text-body-md text-surface-secondary">
              Browse topics first. Create an account to post, vote, or comment.
            </p>
          </div>
          <div className="flex w-full flex-col gap-space-3 md:w-auto md:flex-row">
            <Link
              href="/register"
              className="w-full md:w-auto inline-flex items-center justify-center h-12 px-space-6 rounded-md bg-brand-accent text-on-brand-accent font-label text-label-lg hover:opacity-90 transition-opacity"
            >
              Create an account
            </Link>
            <Link
              href="/explore"
              className="w-full md:w-auto inline-flex items-center justify-center h-12 px-space-6 rounded-md border border-border text-on-brand-dark hover:bg-brand-primary-hover font-label text-label-lg transition-colors"
            >
              Browse discussions
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
