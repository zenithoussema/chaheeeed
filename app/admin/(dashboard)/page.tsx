import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Download,
  FileJson,
  MessageSquare,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { SetupNotice } from "@/components/admin/SetupNotice";
import { StatCard } from "@/components/admin/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClasses } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { FloralDivider, HeartDoodle, Sprig } from "@/components/decor/Botanical";
import {
  computeStats,
  fetchParticipantRows,
} from "@/lib/admin/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { formatDate, formatShortDate, initials, percentage, timeAgo } from "@/lib/utils";
import { TOTAL_QUESTIONS } from "@/lib/questions/data";

export const metadata: Metadata = {
  title: "نظرة عامة",
  robots: { index: false, follow: false },
};

export default async function AdminOverviewPage() {
  if (!isSupabaseConfigured()) {
    return <SetupNotice />;
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return <SetupNotice />;

  const { rows, error } = await fetchParticipantRows(admin, {
    status: "all",
    sort: "newest",
  });

  if (error) {
    return (
      <div className="rounded-2xl border border-[#D8B4B4] bg-[#FBEDED] p-5 text-[12px] leading-6 text-[#8F4D4D]">
        تعذر تحميل البيانات: {error}
        <p className="mt-2 text-[11px] opacity-80">
          تأكدي من تنفيذ migration قاعدة البيانات ومن صلاحيات service role.
        </p>
      </div>
    );
  }

  const stats = computeStats(rows);
  const recent = [...rows]
    .sort(
      (a, b) =>
        new Date(b.last_activity_at).getTime() -
        new Date(a.last_activity_at).getTime()
    )
    .slice(0, 6);

  const today = formatShortDate(new Date().toISOString());

  return (
    <div>
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-card/60 px-3 py-1.5 text-[10px] tracking-[0.14em] text-muted">
            <Sparkles className="size-3 text-gold" />
            {today}
          </p>
          <h1 className="mt-3 text-2xl font-semibold text-ink sm:text-3xl">
            أهلاً بك ♡
          </h1>
          <p className="mt-2 text-[12.5px] leading-6 text-muted">
            كل ما شاركته المشاركات، في مكان واحد وهادئ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/api/admin/export?format=csv"
            className={buttonClasses({
              variant: "outline",
              size: "sm",
              className: "bg-card/60 text-[11px]",
            })}
          >
            <Download className="size-3.5" />
            CSV
          </Link>
          <Link
            href="/api/admin/export?format=json"
            className={buttonClasses({
              variant: "outline",
              size: "sm",
              className: "bg-card/60 text-[11px]",
            })}
          >
            <FileJson className="size-3.5" />
            JSON
          </Link>
          <Link
            href="/admin/participants"
            className={buttonClasses({ size: "sm", className: "text-[11px]" })}
          >
            كل المشاركات
            <ArrowLeft className="size-3.5" />
          </Link>
        </div>
      </header>

      <section className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="إجمالي المشاركات"
          value={stats.totalParticipants}
          hint="أشخاص بدأوا الرحلة"
          icon={Users}
          accent="rose"
        />
        <StatCard
          label="مكتملة"
          value={stats.completed}
          hint={`${stats.completionRate}% نسبة الإكمال`}
          icon={CheckCircle2}
          accent="sage"
        />
        <StatCard
          label="غير مكتملة"
          value={stats.incomplete}
          hint="بدأوا ولم يصلوا للنهاية"
          icon={Clock3}
          accent="gold"
        />
        <StatCard
          label="إجابات محفوظة"
          value={stats.totalAnswers}
          hint={`${stats.skipped} سؤالاً تم تخطيه`}
          icon={MessageSquare}
          accent="ink"
        />
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative overflow-hidden rounded-3xl border border-line bg-card/65 p-6">
          <div className="absolute -left-10 -top-12 h-36 w-36 rounded-full blob-blush opacity-50 blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] tracking-wide text-muted">
                  نسبة إكمال الرحلات
                </p>
                <p className="mt-1 font-display text-4xl text-ink">
                  {stats.completionRate}
                  <span className="text-lg text-muted">%</span>
                </p>
              </div>
              <span className="grid size-11 place-items-center rounded-full border border-sage/25 bg-sage/10 text-[#637257]">
                <TrendingUp className="size-4" />
              </span>
            </div>
            <ProgressBar value={stats.completionRate} className="mt-5 h-2" />
            <div className="mt-3 flex items-center justify-between text-[10px] text-muted">
              <span>{stats.completed} مكتملة</span>
              <span>{stats.incomplete} غير مكتملة</span>
            </div>

            <FloralDivider className="my-6 opacity-70" />

            <p className="text-[11.5px] leading-6 text-muted">
              {stats.totalParticipants === 0
                ? "لم تبدأ أي مشاركة بعد. عندما تشاركين رابط الموقع، ستظهر التفاصيل هنا."
                : `تم حفظ ${stats.totalAnswers} إجابة حتى الآن من ${stats.totalParticipants} مشاركة.`}
            </p>
            <div className="mt-4 flex items-center gap-2 text-petal">
              <Sprig className="h-9 w-6 -rotate-12 opacity-60" />
              <HeartDoodle size={12} />
              <Sprig className="h-9 w-6 rotate-12 opacity-60" />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-line bg-card/55 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold text-ink">
                آخر النشاطات
              </h2>
              <p className="mt-1 text-[10px] text-muted">
                أحدث المشاركات أو التحديثات
              </p>
            </div>
            <Link
              href="/admin/participants"
              className="text-[10px] text-rosewood transition-colors hover:text-ink"
            >
              عرض الكل
            </Link>
          </div>

          {recent.length === 0 ? (
            <EmptyState
              className="mt-4 border-0 bg-transparent py-8"
              title="لا يوجد نشاط بعد"
              description="ستظهر هنا آخر المشاركات فور بدء أول رحلة."
            />
          ) : (
            <div className="mt-4 divide-y divide-line/70">
              {recent.map((row) => (
                <Link
                  key={row.session_id}
                  href={`/admin/participants/${row.session_id}`}
                  className="flex items-center gap-3 py-3 transition-colors hover:bg-blush/10"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-[#FBF5EF] text-[12px] font-semibold text-rosewood">
                    {initials(row.nickname)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[12.5px] font-medium text-ink">
                        {row.nickname}
                      </p>
                      <StatusBadge
                        completed={row.completion_status === "completed"}
                        className="shrink-0 scale-90"
                      />
                    </div>
                    <p className="mt-0.5 text-[10px] text-muted">
                      {row.answered_count} إجابة · آخر نشاط{" "}
                      {timeAgo(row.last_activity_at)}
                    </p>
                  </div>
                  <div className="hidden w-20 sm:block">
                    <ProgressBar
                      value={percentage(
                        Number(row.answered_count) + Number(row.skipped_count),
                        TOTAL_QUESTIONS
                      )}
                      className="h-1"
                    />
                  </div>
                  <ArrowLeft className="size-3.5 text-muted/50" />
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <p className="mt-6 text-center text-[10px] text-muted/60">
        هذه المساحة محمية. بيانات المشاركات لا تظهر في أي صفحة عامة.
      </p>
    </div>
  );
}
