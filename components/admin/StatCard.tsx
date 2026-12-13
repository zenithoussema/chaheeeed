import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "rose",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  accent?: "rose" | "sage" | "gold" | "ink";
}) {
  const accents = {
    rose: "bg-blush/45 text-rosewood border-rosewood/15",
    sage: "bg-sage/15 text-[#637257] border-sage/25",
    gold: "bg-gold/10 text-[#8B7152] border-gold/25",
    ink: "bg-card text-ink border-line",
  };

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-line bg-card/65 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:bg-card hover:shadow-soft sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] tracking-wide text-muted">{label}</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">
            {value}
          </p>
          {hint ? (
            <p className="mt-1 text-[10px] leading-5 text-muted/75">{hint}</p>
          ) : null}
        </div>
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full border transition-transform duration-500 group-hover:-rotate-6",
            accents[accent]
          )}
        >
          <Icon className="size-4" strokeWidth={1.7} />
        </span>
      </div>
    </div>
  );
}
