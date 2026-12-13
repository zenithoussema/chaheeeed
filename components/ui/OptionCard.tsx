"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function OptionCard({
  label,
  selected,
  onClick,
  index,
  multiple = false,
  description,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  index?: number;
  multiple?: boolean;
  description?: string;
}) {
  return (
    <button
      type="button"
      role={multiple ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "group flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-right transition-all duration-300",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rosewood/35 focus-visible:ring-offset-2 focus-visible:ring-offset-cream",
        selected
          ? "border-rosewood/45 bg-blush/45 shadow-[0_10px_30px_-22px_rgba(88,67,71,0.45)]"
          : "border-line/90 bg-card/55 hover:border-rosewood/30 hover:bg-card"
      )}
    >
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full border text-[11px] transition-colors",
          selected
            ? "border-rosewood bg-rosewood text-card"
            : "border-line bg-card text-muted group-hover:border-petal/70"
        )}
      >
        {selected ? (
          <Check className="size-3.5" strokeWidth={2.2} />
        ) : index !== undefined ? (
          <span>{index + 1}</span>
        ) : (
          <span
            className={cn(
              "size-1.5 rounded-full bg-current",
              multiple && "rounded-[3px]"
            )}
          />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span dir="auto" className="block text-[15px] leading-6 text-ink">
          {label}
        </span>
        {description ? (
          <span className="mt-0.5 block text-xs leading-5 text-muted">
            {description}
          </span>
        ) : null}
      </span>
    </button>
  );
}
