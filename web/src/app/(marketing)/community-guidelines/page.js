export const metadata = {
  title: "Community Guidelines",
};

const RULES = [
  {
    title: "Respectful public conversation",
    body: "Disagree with ideas, policies, and arguments—not with people. Constructive criticism is welcome; personal abuse is not.",
  },
  {
    title: "No harassment, threats, or impersonation",
    body: "Targeted harassment, intimidation, threats of violence, doxxing, or impersonating other individuals or organizations is prohibited.",
  },
  {
    title: "No spam or unlawful content",
    body: "Automated flooding, deceptive links, commercial spam, and unlawful material are removed from public feeds.",
  },
  {
    title: "Reporting & human moderation",
    body: "Any registered user can report a post or comment for review. Reports are evaluated by human moderation workflows against these published rules.",
  },
];

export default function CommunityGuidelinesPage() {
  return (
    <div className="max-w-3xl mx-auto w-full px-space-4 md:px-space-6 py-space-12 md:py-space-16 flex flex-col gap-space-8">
      <header className="border-b border-border pb-space-6">
        <p className="font-label text-label-md text-text-secondary mb-space-2">
          Community Standards
        </p>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-text-primary">
          Community Guidelines
        </h1>
        <p className="font-body text-body-md text-text-secondary mt-space-2">
          Standards that keep public discussions constructive, safe, and open to
          differing viewpoints.
        </p>
      </header>

      <section className="flex flex-col gap-space-4">
        {RULES.map((rule) => (
          <article
            key={rule.title}
            className="bg-surface border border-border rounded-lg p-space-6"
          >
            <h2 className="font-title text-title-md text-text-primary mb-space-2">
              {rule.title}
            </h2>
            <p className="font-body text-body-sm text-text-secondary">{rule.body}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
