import Badge from "@/components/ui/Badge";

export const metadata = {
  title: "Terms of Service",
};

const SECTIONS = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    body: "By creating an OpenVoice account or using public discussions, you agree to these Terms of Service and the Community Guidelines.",
  },
  {
    id: "accounts",
    title: "2. Pseudonymous Accounts",
    body: "Keep your password and recovery code safe. OpenVoice cannot restore access if you lose both.",
  },
  {
    id: "public-content",
    title: "3. Public Content & Licensing",
    body: "Opinions and comments are public by default. You retain ownership of your text and grant OpenVoice a non-exclusive license to display it.",
  },
  {
    id: "conduct",
    title: "4. Acceptable Conduct",
    body: "You must follow applicable laws and the Community Guidelines.",
  },
  {
    id: "termination",
    title: "5. Account Deletion",
    body: "You can delete your account from Settings. Account deletion revokes active sessions and removes account credentials.",
  },
];

export default function TermsPage() {
  return (
    <div className="max-w-5xl mx-auto w-full px-space-4 md:px-space-6 py-space-12 grid grid-cols-1 md:grid-cols-12 gap-space-8">
      <aside className="md:col-span-4">
        <div className="sticky top-24 bg-surface border border-border rounded-lg p-space-5 flex flex-col gap-space-3">
          <h2 className="font-title text-title-md text-text-primary">Contents</h2>
          <nav
            aria-label="Terms sections"
            className="flex flex-col gap-space-2 font-label text-label-md text-text-secondary"
          >
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="hover:text-text-primary">
                {s.title}
              </a>
            ))}
          </nav>
        </div>
      </aside>

      <article className="md:col-span-8 bg-surface border border-border rounded-lg p-space-6 md:p-space-8 flex flex-col gap-space-6">
        <header className="border-b border-border pb-space-4 flex flex-col items-start gap-space-3">
          <Badge variant="warning">Draft — legal review pending</Badge>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-text-primary">
            Terms of Service
          </h1>
          <p className="font-label text-label-md text-text-secondary">
            Date to be added after legal review
          </p>
        </header>

        {SECTIONS.map((s) => (
          <section key={s.id} id={s.id} className="flex flex-col gap-space-2">
            <h2 className="font-title text-title-md text-text-primary">{s.title}</h2>
            <p className="font-body text-body-md text-text-secondary">{s.body}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
