import Link from "next/link";
import { LuMenu as Menu } from "react-icons/lu";

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/explore", label: "Explore" },
  { href: "/privacy-and-security", label: "Privacy & Security" },
  { href: "/community-guidelines", label: "Community Guidelines" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy-policy", label: "Privacy Policy" },
];

export default function PublicMobileMenu({
  isAuthenticated,
  className = "md:hidden",
}) {
  return (
    <details
      className={`relative ${className}`}
      onClick={(event) => {
        if (event.target.closest("a")) event.currentTarget.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary
        aria-label="Open public navigation"
        className="w-11 h-11 list-none inline-flex items-center justify-center rounded-sm text-text-primary hover:bg-surface-secondary cursor-pointer"
      >
        <Menu className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
      </summary>
      <div className="absolute right-0 top-full z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-surface p-space-2 shadow-[var(--ov-shadow-sm)]">
        <nav
          aria-label="Public website navigation"
          className="flex flex-col"
        >
          {PUBLIC_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="min-h-11 px-space-3 inline-flex items-center rounded-sm font-label text-label-md text-text-primary hover:bg-surface-secondary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="mt-space-2 border-t border-border pt-space-2">
          {isAuthenticated ? (
            <Link
              href="/home"
              className="min-h-11 px-space-3 inline-flex w-full items-center rounded-sm font-label text-label-md text-text-primary hover:bg-surface-secondary"
            >
              Open the app
            </Link>
          ) : (
            <div className="grid grid-cols-2 gap-space-2">
              <Link
                href="/login"
                className="min-h-11 px-space-2 inline-flex items-center justify-center rounded-md border border-border font-label text-label-md text-text-primary hover:bg-surface-secondary"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="min-h-11 px-space-2 inline-flex items-center justify-center rounded-md bg-brand-primary font-label text-label-md text-on-brand-primary hover:bg-brand-primary-hover"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </details>
  );
}
