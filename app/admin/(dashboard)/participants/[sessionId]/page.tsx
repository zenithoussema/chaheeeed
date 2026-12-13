import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  FileJson,
  HeartPulse,
  MessageSquare,
  SkipForward,
  Sparkles,
  UserRound,
} from "lucide-react";
import { SetupNotice } from "@/components/admin/SetupNotice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { buttonClasses } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  FloralDivider,
  HeartDoodle,
  Sprig,
} from "@/components/decor/Botanical";
import { fetchParticipantDetail } from "@/lib/admin/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  categories,
  questionsByCategory,
  TOTAL_QUESTIONS,
} from "@/lib/questions/data";
import { extractAnswerValue } from "@/lib/db/mappers";
import { formatDate, initials, percentage } from "@/lib/utils";

export const metadata: Metadata = {
  title: "تفاصيل المشاركة",
  robots: { index: false, follow: false },
};

export default async function ParticipantDetailPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  if (!isSupabaseConfigured()) {
    return <SetupNotice />;
  }

  const { sessionId } = await params;
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      sessionId
    )
  ) {
    notFound();
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return <SetupNotice />;

  const { detail, error } = await fetchParticipantDetail(admin, sessionId);

  if (error) {
    return (
      <div className="rounded-2xl border border-[#D8B4B4] bg-[#FBEDED] p-5 text-[12px] leading-6 text-[#8F4D4D]">
        تعذر تحميل تفاصيل المشاركة: {error}
      </div>
    );
  }

  if (!detail) notFound();

  const { overview, answers } = detail;
  const answered = Number(overview.answered_count ?? 0);
  const skipped = Number(overview.skipped_count ?? 0);
  const unanswered = Math.max(TOTAL_QUESTIONS - answered - skipped, 0);
  const progress = percentage(answered + skipped, TOTAL_QUESTIONS);
  const answerMap = new Map(
    answers.map((answer) => [answer.question_id, answer])
  );

  const registration = [
    { label: "الاسم أو اللقب", value: overview.nickname },
    { label: "الفئة العمرية", value: overview.age_range ?? "لم تحدد" },
    { label: "المزاج", value: overview.mood ?? "لم تحدث" },
    {
      label: "في التجمعات",
      value: overview.social_personality ?? "لم تحدث",
    },
    {
      label: "تفضيل الأسئلة",
      value: overview.preferred_depth ?? "لم تحدث",
    },
    { label: "تاريخ البداية", value: formatDate(overview.created_at) },
    { label: "آخر نشاط", value: formatDate(overview.last_activity_at) },
    {
      label: "تاريخ الإكمال",
      value: overview.completed_at
        ? formatDate(overview.completed_at)
        : "لم تكتمل بعد",
    },
  ];

  return (
    <div>
      <Link
        href="/admin/participants"
        className="inline-flex items-center gap-1.5 text-[11px] text-muted transition-colors hover:text-rosewood"
      >
        <ArrowRight className="size-3.5" />
        كل المشاركات
      </Link>

      <header className="mt-4 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div className="flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full border border-line bg-[#FBF5EF] text-xl font-semibold text-rosewood">
            {initials(overview.nickname)}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
                {overview.nickname}
              </h1>
              <StatusBadge
                completed={overview.completion_status === "completed"}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-muted">
              بدأت {formatDate(overview.created_at)} · آخر نشاط{" "}
              {formatDate(overview.last_activity_at)}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <ProgressBar value={progress} className="h-1.5 w-40" />
              <span className="text-[10px] tabular-nums text-muted">
                {progress}% · {answered + skipped} / {TOTAL_QUESTIONS}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/admin/export?format=csv&sessionId=${overview.session_id}`}
            className={buttonClasses({
              variant: "outline",
              size: "sm",
              className: "bg-card/60 text-[11px]",
            })}
          >
            <Download className="size-3.5" />
            CSV
          </a>
          <a
            href={`/api/admin/export?format=json&sessionId=${overview.session_id}`}
            className={buttonClasses({
              variant: "outline",
              size: "sm",
              className: "bg-card/60 text-[11px]",
            })}
          >
            <FileJson className="size-3.5" />
            JSON
          </a>
        </div>
      </header>

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-card/60 p-4">
          <p className="flex items-center gap-1.5 text-[10px] text-muted">
            <MessageSquare className="size-3" />
            إجابات
          </p>
          <p className="mt-1.5 text-xl font-semibold tabular-nums text-ink">
            {answered}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-card/60 p-4">
          <p className="flex items-center gap-1.5 text-[10px] text-muted">
            <SkipForward className="size-3" />
            تم تخطيها
          </p>
          <p className="mt-1.5 text-xl font-semibold tabular-nums text-ink">
            {skipped}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-card/60 p-4">
          <p className="flex items-center gap-1.5 text-[10px] text-muted">
            <Clock3 className="size-3" />
            بدون إجابة
          </p>
          <p className="mt-1.5 text-xl font-semibold tabular-nums text-ink">
            {unanswered}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-card/60 p-4">
          <p className="flex items-center gap-1.5 text-[10px] text-muted">
            <CheckCircle2 className="size-3" />
            الحالة
          </p>
          <p className="mt-1.5 text-[12px] font-medium text-ink">
            {overview.completion_status === "completed"
              ? "أكملت الرحلة"
              : "لم تكمل بعد"}
          </p>
        </div>
      </section>

      <section className="mt-4 rounded-3xl border border-line bg-card/55 p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <UserRound className="size-4 text-rosewood" strokeWidth={1.6} />
          <h2 className="text-[14px] font-semibold text-ink">
            معلومات التسجيل
          </h2>
          <span className="mr-auto rounded-full bg-blush/30 px-2 py-0.5 text-[9px] text-muted">
            اختيارية
          </span>
        </div>
        <div className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          {registration.map((item) => (
            <div key={item.label}>
              <p className="text-[9px] tracking-wide text-muted">
                {item.label}
              </p>
              <p className="mt-1 text-[12px] leading-6 text-ink">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-1.5">
        {categories.map((category) => {
          const categoryQuestions = questionsByCategory.get(category.id) ?? [];
          const categoryAnswers = categoryQuestions.filter((question) => {
            const answer = answerMap.get(question.id);
            return answer && !answer.is_skipped;
          }).length;
          return (
            <a
              key={category.id}
              href={`#category-${category.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card/50 px-3 py-1.5 text-[10px] text-muted transition-colors hover:border-rosewood/25 hover:bg-card hover:text-ink"
            >
              <span>{category.emoji}</span>
              {category.title}
              <span className="text-muted/50">
                {categoryAnswers}/{categoryQuestions.length}
              </span>
            </a>
          );
        })}
      </div>

      <div className="mt-6 space-y-4">
        {categories.map((category) => {
          const categoryQuestions = questionsByCategory.get(category.id) ?? [];
          return (
            <section
              key={category.id}
              id={`category-${category.id}`}
              className="scroll-mt-20 overflow-hidden rounded-3xl border border-line bg-card/55"
            >
              <header className="flex flex-wrap items-center gap-3 border-b border-line/70 bg-blush/15 px-5 py-4">
                <span className="text-lg">{category.emoji}</span>
                <div>
                  <h2 className="text-[14px] font-semibold text-ink">
                    {category.title}
                  </h2>
                  <p className="text-[9px] text-muted">
                    القسم {category.id} · {categoryQuestions.length} أسئلة
                  </p>
                </div>
                <span className="mr-auto text-[10px] text-muted">
                  {
                    categoryQuestions.filter((question) => {
                      const answer = answerMap.get(question.id);
                      return answer && !answer.is_skipped;
                    }).length
                  }{" "}
                  إجابة
                </span>
              </header>

              <div className="divide-y divide-line/60 px-5">
                {categoryQuestions.map((question) => {
                  const answer = answerMap.get(question.id);
                  const value = answer
                    ? extractAnswerValue({
                        question_id: answer.question_id,
                        answer_text: answer.answer_text,
                        answer_json: answer.answer_json,
                        is_skipped: answer.is_skipped,
                        updated_at: answer.updated_at,
                      })
                    : null;
                  const display = Array.isArray(value)
                    ? value.join(" • ")
                    : value;
                  const isSkipped = Boolean(answer?.is_skipped);
                  const isUnanswered = !answer || (!isSkipped && !display);

                  return (
                    <div
                      key={question.id}
                      className="grid gap-2.5 py-4 sm:grid-cols-[0.9fr_1.1fr] sm:gap-6"
                    >
                      <div className="flex gap-2.5">
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-line bg-card text-[9px] tabular-nums text-muted">
                          {question.number}
                        </span>
                        <p className="text-[12px] leading-6 text-ink/90">
                          {question.text}
                        </p>
                      </div>

                      <div className="pr-8 sm:pr-0">
                        {isSkipped ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[10px] text-[#8B7152]">
                            <SkipForward className="size-3" />
                            تم تخطي هذا السؤال
                          </span>
                        ) : isUnanswered ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted/70">
                            <span className="size-1 rounded-full bg-muted/40" />
                            لم تُجب
                          </span>
                        ) : (
                          <div>
                            <p className="whitespace-pre-wrap text-[12.5px] leading-7 text-ink">
                              {display}
                            </p>
                            {answer ? (
                              <p className="mt-1.5 text-[9px] text-muted/60">
                                حُفظت {formatDate(answer.updated_at)}
                              </p>
                            ) : null}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col items-center gap-3">
        <FloralDivider className="opacity-60" />
        <p className="flex items-center gap-2 text-[10px] text-muted/60">
          <Sprig className="h-6 w-4 opacity-60" />
          نهاية دفتر {overview.nickname}
          <HeartDoodle size={10} className="text-petal" />
          <Sparkles className="size-3 text-gold/60" />
        </p>
        <p className="text-[9px] text-muted/40">
          <CalendarDays className="ml-1 inline size-3" />
          {formatDate(overview.created_at, { dateStyle: "full", timeStyle: undefined })}
        </p>
      </div>
    </div>
  );
}
