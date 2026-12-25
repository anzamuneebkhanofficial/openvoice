"use client";

import {
  LuChevronLeft as ChevronLeft,
  LuChevronRight as ChevronRight,
} from "react-icons/lu";
import { cn } from "@/lib/formatters";

/**
 * Numeric pagination for profile post lists (OpenVoice-PRD.md §15.2).
 */
export default function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-space-2 pt-space-2"
    >
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page <= 1}
        aria-label="Previous page"
        className="h-9 w-9 inline-flex items-center justify-center rounded-sm border border-border bg-surface text-text-primary hover:bg-surface-secondary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
      </button>

      {pages.map((num) => (
        <button
          key={num}
          type="button"
          onClick={() => onPageChange(num)}
          aria-current={num === page ? "page" : undefined}
          className={cn(
            "h-9 min-w-9 px-space-3 inline-flex items-center justify-center rounded-sm font-label text-label-md tabular-nums transition-colors cursor-pointer",
            num === page
              ? "bg-brand-primary text-on-brand-primary border border-transparent"
              : "bg-surface text-text-secondary border border-border hover:bg-surface-secondary hover:text-text-primary"
          )}
        >
          {num}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="h-9 w-9 inline-flex items-center justify-center rounded-sm border border-border bg-surface text-text-primary hover:bg-surface-secondary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
      </button>
    </nav>
  );
}
