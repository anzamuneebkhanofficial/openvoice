import Badge from "@/components/ui/Badge";

export const metadata = {
  title: "Privacy Policy",
};

const SECTIONS = [
  {
    id: "collected",
    title: "1. Information Collected",
    body: "OpenVoice stores your pseudonymous username, password hash, recovery-code hash, optional profile bio, and the opinions, comments, and votes you submit.",
  },
  {
    id: "not-required",
    title: "2. Information Not Required",
    body: "You do not need to provide your real name, email address, phone number, government ID, or device contacts to use OpenVoice.",
  },
  {
    id: "sessions",
    title: "3. Authentication & Session Handling",
    body: "Session cookies keep you signed in. You can revoke active sessions in Security settings.",
  },
  {
    id: "public",
    title: "4. Public Content",
    body: "Opinions and comments are public. They may appear in search results or be shared outside OpenVoice.",
  },
  {
    id: "retention",
    title: "5. Retention & Deletion",
    body: "You can delete your account from Settings. See Delete account for details about what happens to your posts.",
  },
  {
    id: "infrastructure",
    title: "6. Hosting & Infrastructure Limitations",
    body: "Hosting and network providers may process technical information needed to deliver the service.",
  },
  {
    id: "rights",
    title: "7. User Rights & Contact",
    body: "Contact details for privacy questions will be added after legal review.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-5xl mx-auto w-full px-space-4 md:px-space-6 py-space-12 grid grid-cols-1 md:grid-cols-12 gap-space-8">
      <aside className="md:col-span-4">
        <div className="sticky top-24 bg-surface border border-border rounded-lg p-space-5 flex flex-col gap-space-3">
          <h2 className="font-title text-title-md text-text-primary">
            Policy Sections
          </h2>
          <nav
            aria-label="Privacy policy sections"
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
            Privacy Policy
          </h1>
        </header>

        {SECTIONS.map((s) => (
          <section key={s.id} id={s.id} className="flex flex-col gap-space-1">
            <h2 className="font-title text-title-md text-text-primary">{s.title}</h2>
            <p className="font-body text-body-md text-text-secondary">{s.body}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
