import { cn } from "@/lib/formatters";

const VARIANTS = {
  neutral: "bg-surface-secondary border border-border text-text-primary",
  muted: "bg-surface-secondary border border-transparent text-text-secondary",
  accent: "bg-brand-accent border border-transparent text-on-brand-accent",
  success: "bg-success-surface border border-success text-on-success-surface",
  warning: "bg-warning-surface border border-warning text-on-warning-surface",
  danger: "bg-danger-surface border border-danger text-on-danger-surface",
  agree: "bg-agree-surface border border-agree text-on-agree-surface",
  disagree: "bg-disagree-surface border border-disagree text-on-disagree-surface",
};

export default function Badge({
  children,
  variant = "neutral",
  className = "",
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-space-3 py-space-1 rounded-full font-label text-label-sm whitespace-nowrap",
        VARIANTS[variant] || VARIANTS.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}
