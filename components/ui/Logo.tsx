import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/",
  className,
  compact = false,
}: {
  href?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rosewood/40 focus-visible:ring-offset-4 focus-visible:ring-offset-cream",
        className
      )}
      aria-label="A Little About You — الصفحة الرئيسية"
    >
      <span className="relative grid size-10 place-items-center rounded-full border border-rosewood/25 bg-card/70 shadow-soft transition-transform duration-500 group-hover:-rotate-6">
        <span className="font-display text-[15px] font-semibold text-rosewood">
          A
        </span>
        <span className="absolute -left-1 -top-1 text-[10px] text-petal">✦</span>
      </span>
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[15px] tracking-wide text-ink">
            A Little About You
          </span>
          <span className="mt-1 text-[10px] tracking-[0.22em] text-muted">
            a personal journal
          </span>
        </span>
      ) : null}
    </Link>
  );
}
