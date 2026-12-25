"use client";

import { cn } from "@/lib/formatters";

export default function Tabs({ items = [], value, onChange, ariaLabel = "Tabs", className = "" }) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center gap-space-1 bg-surface-secondary p-space-1 rounded-md border border-border",
        className
      )}
    >
      {items.map((item) => {
        const active = value === item.value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              "px-space-4 py-space-1.5 rounded-sm font-label text-label-md transition-colors duration-[120ms] cursor-pointer whitespace-nowrap",
              active
                ? "bg-surface border border-border text-text-primary shadow-[var(--ov-shadow-xs)]"
                : "border border-transparent text-text-secondary hover:text-text-primary"
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
