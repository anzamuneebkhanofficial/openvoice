import { cn, getAvatarInitials, getAvatarTone } from "@/lib/formatters";

const SIZES = {
  xs: "w-7 h-7 text-label-sm",
  sm: "w-8 h-8 text-label-sm",
  md: "w-10 h-10 text-label-md",
  lg: "w-12 h-12 text-label-lg",
  xl: "w-16 h-16 text-title-lg",
};

/**
 * Generated pseudonymous avatar (no image uploads in Phase 1).
 */
export default function Avatar({
  username = "",
  displayName = "",
  seed,
  size = "md",
  className = "",
}) {
  const initials = getAvatarInitials(username, displayName);
  const tone = getAvatarTone(seed || username || displayName || "ov");

  return (
    <span
      className={cn(
        "rounded-full border inline-flex items-center justify-center font-label font-semibold select-none shrink-0",
        SIZES[size] || SIZES.md,
        tone.bg,
        tone.text,
        tone.border,
        className
      )}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
