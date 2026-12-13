import { cn } from "@/lib/utils";

export function StatusBadge({
  completed,
  className,
}: {
  completed: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
        completed
          ? "border-sage/35 bg-sage/10 text-[#637257]"
          : "border-gold/35 bg-gold/10 text-[#8B7152]",
        className
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          completed ? "bg-sage" : "bg-gold"
        )}
      />
      {completed ? "مكتملة" : "غير مكتملة"}
    </span>
  );
}
