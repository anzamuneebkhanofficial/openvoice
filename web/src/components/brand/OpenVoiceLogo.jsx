import { cn } from "@/lib/formatters";

/**
 * OpenVoice Logo System
 * Exact SVG geometry from doc/00_openvoice_brand_identity_logo_system/code.html
 * Variants: 'horizontal-light' | 'horizontal-dark' | 'icon' | 'compact'
 */
export default function OpenVoiceLogo({
  variant = "horizontal-light",
  size = 28,
  showLabel = true,
  className = "",
}) {
  if (variant === "compact") {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center w-9 h-9 rounded-md bg-brand-primary shrink-0",
          className
        )}
        aria-label="OpenVoice"
      >
        <svg width={22} height={22} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M18 4C10.268 4 4 9.82 4 17c0 3.49 1.482 6.66 3.896 8.995L6.5 31.5l5.95-2.18A14.66 14.66 0 0 0 18 30c7.732 0 14-5.82 14-13S25.732 4 18 4Z"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M15 13.5a5 5 0 0 1 0 7"
            stroke="#C8F031"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="23" cy="17" r="2.5" fill="#C8F031" />
        </svg>
      </span>
    );
  }

  const isDark = variant === "horizontal-dark";

  return (
    <span className={cn("inline-flex items-center gap-space-2", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <path
          d="M18 4C10.268 4 4 9.82 4 17c0 3.49 1.482 6.66 3.896 8.995L6.5 31.5l5.95-2.18A14.66 14.66 0 0 0 18 30c7.732 0 14-5.82 14-13S25.732 4 18 4Z"
          stroke={isDark ? "#FFFFFF" : "#111311"}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M14.5 13.5a5 5 0 0 1 0 7"
          stroke={isDark ? "#FFFFFF" : "#111311"}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M19 11a8.5 8.5 0 0 1 0 12"
          stroke={isDark ? "#C8F031" : "#2F6B1F"}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle
          cx="24"
          cy="17"
          r="2.2"
          fill={isDark ? "#C8F031" : "#2F6B1F"}
          stroke={isDark ? undefined : "#111311"}
          strokeWidth={isDark ? undefined : "1.5"}
        />
      </svg>
      {variant !== "icon" && showLabel && (
        <span
          className={cn(
            "font-headline text-title-md tracking-tight leading-none",
            isDark ? "text-on-brand-dark" : "text-text-primary"
          )}
        >
          OpenVoice
        </span>
      )}
    </span>
  );
}
