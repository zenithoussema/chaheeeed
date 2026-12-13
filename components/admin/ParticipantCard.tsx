import Link from "next/link";
import { ArrowLeft, Clock3, MessageSquare } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { initials, formatDate, timeAgo, percentage } from "@/lib/utils";
import { TOTAL_QUESTIONS } from "@/lib/questions/data";
import type { ParticipantOverviewRow } from "@/types";

export function ParticipantCard({ row }: { row: ParticipantOverviewRow }) {
  const answered = Number(row.answered_count ?? 0);
  const skipped = Number(row.skipped_count ?? 0);
  const progress = percentage(answered + skipped, TOTAL_QUESTIONS);

  return (
    <Link
      href={`/admin/participants/${row.session_id}`}
      className="group block rounded-2xl border border-line bg-card/60 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-rosewood/25 hover:bg-card hover:shadow-soft sm:p-5"
    >
      <div className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-[#FBF5EF] text-base font-semibold text-rosewood">
          {initials(row.nickname)}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-[15px] font-semibold text-ink">
              {row.nickname}
            </h3>
            <StatusBadge
              completed={row.completion_status === "completed"}
            />
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted">
            <span>بدأت {formatDate(row.created_at, { dateStyle: "medium", timeStyle: undefined })}</span>
            <span className="hidden h-3 w-px bg-line sm:block" />
            <span className="inline-flex items-center gap-1">
              <Clock3 className="size-3" />
              آخر نشاط {timeAgo(row.last_activity_at)}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <ProgressBar value={progress} className="h-1 flex-1" />
            <span className="shrink-0 text-[10px] tabular-nums text-muted">
              {answered} / {TOTAL_QUESTIONS}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] text-muted/80">
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="size-3" />
              {answered} إجابة
            </span>
            {skipped > 0 ? <span>{skipped} تخطي</span> : null}
            {row.age_range ? <span>{row.age_range}</span> : null}
            {row.mood ? <span>{row.mood}</span> : null}
          </div>
        </div>

        <ArrowLeft className="mt-1 size-4 shrink-0 text-muted/50 transition-all duration-300 group-hover:-translate-x-1 group-hover:text-rosewood" />
      </div>
    </Link>
  );
}
