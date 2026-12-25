import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/about", label: "About" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/explore", label: "Explore" },
  { href: "/privacy-and-security", label: "Privacy & security" },
  { href: "/community-guidelines", label: "Community guidelines" },
  { href: "/terms", label: "Terms of service" },
  { href: "/privacy-policy", label: "Privacy policy" },
];

export default function MarketingFooter() {
  return (
    <footer className="bg-surface border-t border-border py-space-10 mt-auto">
      <div className="max-w-6xl mx-auto px-space-4 md:px-space-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-space-6">
        <span className="font-headline text-title-md text-text-primary">
          OpenVoice
        </span>
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-space-5 gap-y-space-2 font-label text-label-md text-text-secondary"
        >
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-text-primary transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
