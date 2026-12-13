import { Database, KeyRound, TerminalSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export function SetupNotice({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-line bg-card/80 p-6 shadow-soft sm:p-8",
        className
      )}
    >
      <div className="absolute -left-10 -top-12 h-36 w-36 rounded-full blob-blush opacity-60 blur-2xl" />
      <div className="relative">
        <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[10px] text-[#8B7152]">
          <Database className="size-3" />
          إعداد قاعدة البيانات
        </p>
        <h2 className="mt-3 text-lg font-semibold text-ink sm:text-xl">
          Supabase لم يُربط بعد
        </h2>
        <p className="mt-2 max-w-2xl text-[12.5px] leading-7 text-muted">
          الواجهة جاهزة بالكامل، لكن الحفظ والقراءة يحتاجان مشروع Supabase.
          أضيفي المتغيرات في <code className="ltr inline-block rounded bg-blush/30 px-1.5 py-0.5 text-[11px]">.env.local</code>
          {" "}ثم شغّلي ملفات الـ migration.
        </p>

        {!compact ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-card text-rosewood">
                <KeyRound className="size-3.5" />
              </span>
              <div>
                <p className="text-[12px] font-medium text-ink">1. المتغيرات</p>
                <pre className="ltr mt-2 overflow-x-auto rounded-xl border border-line bg-[#FBF5EF] p-3 text-left text-[10px] leading-5 text-muted">
{`NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_EMAILS=you@example.com`}
                </pre>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-card text-rosewood">
                <TerminalSquare className="size-3.5" />
              </span>
              <div>
                <p className="text-[12px] font-medium text-ink">
                  2. قاعدة البيانات
                </p>
                <p className="mt-1 text-[11px] leading-6 text-muted">
                  نفّذي الملفين في مجلد{" "}
                  <code className="ltr inline-block rounded bg-blush/30 px-1">
                    supabase/migrations
                  </code>{" "}
                  عبر SQL Editor أو Supabase CLI.
                </p>
                <pre className="ltr mt-2 overflow-x-auto rounded-xl border border-line bg-[#FBF5EF] p-3 text-left text-[10px] leading-5 text-muted">
{`supabase link --project-ref <ref>
supabase db push`}
                </pre>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-card text-rosewood">
                <Database className="size-3.5" />
              </span>
              <div>
                <p className="text-[12px] font-medium text-ink">
                  3. حساب المالك
                </p>
                <p className="mt-1 text-[11px] leading-6 text-muted">
                  أنشئي مستخدمًا واحدًا من Supabase Authentication وأضيفي بريده
                  إلى ADMIN_EMAILS (أو أضيفي user_id إلى جدول admin_users).
                  أوقفي التسجيل العام من إعدادات Auth.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <p className="mt-5 rounded-xl border border-dashed border-line bg-card/50 px-3 py-2 text-[10px] leading-5 text-muted">
          لن تعمل لوحة المالك قبل ربط المشروع. باقي صفحات التجربة تعمل، لكن
          الحفظ سيعرض رسالة واضحة بدل أن يدّعي النجاح.
        </p>
      </div>
    </div>
  );
}
