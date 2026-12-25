import { cn } from "@/lib/formatters";

const VARIANTS = {
  primary:
    "bg-brand-primary text-on-brand-primary hover:bg-brand-primary-hover border border-transparent",
  secondary:
    "bg-surface text-text-primary hover:bg-surface-secondary border border-border",
  accent:
    "bg-brand-accent text-on-brand-accent hover:opacity-90 border border-transparent",
  ghost:
    "bg-transparent text-text-secondary hover:bg-surface-secondary hover:text-text-primary border border-transparent",
  danger:
    "bg-danger text-on-danger hover:opacity-90 border border-transparent",
  agree:
    "bg-surface text-text-primary hover:bg-agree-surface border border-border",
  "agree-active":
    "bg-agree-surface text-on-agree-surface border border-agree font-semibold",
  disagree:
    "bg-surface text-text-primary hover:bg-disagree-surface border border-border",
  "disagree-active":
    "bg-disagree-surface text-on-disagree-surface border border-disagree font-semibold",
};

const SIZES = {
  sm: "h-9 px-space-3 text-label-md rounded-sm",
  md: "h-10 px-space-4 text-label-lg rounded-md",
  lg: "h-11 px-space-5 text-label-lg rounded-md",
  xl: "h-12 px-space-6 text-label-lg rounded-md",
  icon: "h-9 w-9 p-0 rounded-sm",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-space-2 font-label transition-colors duration-[120ms] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0",
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
