export const metadata = {
  title: "Privacy and Security Overview",
};

const PILLARS = [
  {
    title: "No mandatory real-world identity",
    description:
      "Standard registration does not ask for a real name, email address, phone number, or government ID.",
  },
  {
    title: "Pseudonymous profile",
    description:
      "Your public identity is a persistent username and generated avatar, separate from personal contact directories.",
  },
  {
    title: "Necessary authentication cookie",
    description:
      "We use strictly necessary session cookies to keep you signed in and protect account actions—never advertising trackers.",
  },
  {
    title: "Recovery code access",
    description:
      "Because no email or phone is stored, account recovery relies on a one-time recovery code generated at sign-up.",
  },
];

export default function PrivacyAndSecurityPage() {
  return (
    <div className="max-w-4xl mx-auto w-full px-space-4 md:px-space-6 py-space-12 md:py-space-16 flex flex-col gap-space-10">
      <header>
        <p className="font-label text-label-md text-text-secondary mb-space-2">
          Privacy &amp; Security Architecture
        </p>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-text-primary">
          Data minimization and responsible privacy
        </h1>
        <p className="font-body text-body-lg text-text-secondary mt-space-3 max-w-prose">
          OpenVoice is engineered to minimize personal data collection while being
          transparent about what public internet participation entails.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-space-6">
        {PILLARS.map((item) => (
          <div
            key={item.title}
            className="bg-surface border border-border rounded-lg p-space-6 flex flex-col gap-space-2"
          >
            <h2 className="font-title text-title-md text-text-primary">
              {item.title}
            </h2>
            <p className="font-body text-body-sm text-text-secondary">
              {item.description}
            </p>
          </div>
        ))}
      </section>

      <section className="bg-warning-surface border border-warning rounded-lg p-space-6 flex flex-col gap-space-2">
        <h2 className="font-title text-title-md text-on-warning-surface">
          Understanding public internet limitations
        </h2>
        <p className="font-body text-body-sm text-on-warning-surface">
          OpenVoice is a public discussion platform. Opinions, comments, and votes you
          publish are publicly accessible and may be viewed, copied, or shared outside
          OpenVoice. Standard web infrastructure (such as network routing and hosting
          logs) also carries inherent technical limitations—no public web platform can
          guarantee absolute anonymity.
        </p>
      </section>
    </div>
  );
}
