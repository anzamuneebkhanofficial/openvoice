/**
 * Crisp, visible loading spinner using strictly OpenVoice tokens.
 */
export default function LoadingSpinner({ label = "Loading…", className = "" }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`py-space-6 flex flex-col items-center justify-center gap-space-2 ${className}`}
    >
      <span
        className="w-7 h-7 rounded-full border-2 border-border border-t-brand-primary animate-spin"
        aria-hidden="true"
      />
      {label && (
        <span className="font-label text-label-sm text-text-secondary">
          {label}
        </span>
      )}
    </div>
  );
}
