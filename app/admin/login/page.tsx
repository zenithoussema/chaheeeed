import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, LockKeyhole, Sparkles } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { SetupNotice } from "@/components/admin/SetupNotice";
import {
  FloralDivider,
  HeartDoodle,
  RoseLine,
  Sprig,
  StarDoodle,
} from "@/components/decor/Botanical";
import { Logo } from "@/components/ui/Logo";
import { getAdminUser } from "@/lib/auth";
import { isSupabaseAuthConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "دخول المالك",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const configured = isSupabaseAuthConfigured();

  if (configured) {
    const user = await getAdminUser();
    if (user) redirect("/admin");
  }

  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full blob-blush opacity-70 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />

      <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
        <Logo compact />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11px] text-muted transition-colors hover:text-ink"
        >
          <ArrowRight className="size-3.5" />
          العودة للموقع
        </Link>
      </header>

      <main
        id="main"
        className="relative z-10 mx-auto grid w-full max-w-5xl flex-1 items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16"
      >
        <div className="hidden lg:block">
          <div className="relative max-w-md">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-card/60 px-3 py-1.5 text-[10px] tracking-[0.16em] text-muted">
              <LockKeyhole className="size-3" />
              OWNER&apos;S NOOK
            </p>
            <h1 className="mt-5 font-display text-4xl leading-tight text-ink">
              A quiet place
              <br />
              for the <span className="italic text-rosewood">answers.</span>
            </h1>
            <p className="mt-4 text-[13px] leading-7 text-muted">
              هنا تُقرأ الإجابات التي شاركتها المشاركات. مساحة خاصة بصاحب
              الموقع فقط، محمية بحساب Supabase Auth.
            </p>

            <div className="relative mt-8 rounded-3xl border border-line bg-card/60 p-6 shadow-soft">
              <RoseLine className="absolute -left-4 -top-6 h-20 w-20 opacity-50" />
              <p className="font-display text-lg italic leading-8 text-ink" dir="ltr">
                &ldquo;Every answer is a small window left open.&rdquo;
              </p>
              <FloralDivider className="my-5" />
              <div className="flex items-center justify-between text-petal">
                <Sprig className="h-10 w-6 -rotate-12 opacity-60" />
                <HeartDoodle size={13} />
                <StarDoodle size={9} className="text-gold/70" />
                <Sprig className="h-10 w-6 rotate-12 opacity-60" />
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="rounded-4xl border border-line bg-card/85 p-6 shadow-lift sm:p-9">
            <div className="text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-full border border-line bg-[#FCF6EF] text-rosewood">
                <LockKeyhole className="size-5" strokeWidth={1.6} />
              </span>
              <h2 className="mt-4 text-xl font-semibold text-ink">
                دخول لوحة المالك
              </h2>
              <p className="mt-2 text-[11px] leading-6 text-muted">
                للمالك فقط. لا يوجد إنشاء حساب من هنا.
              </p>
            </div>

            <div className="mt-6">
              {configured ? (
                <LoginForm />
              ) : (
                <div className="rounded-2xl border border-dashed border-line bg-card/50 px-4 py-5 text-center text-[12px] leading-7 text-muted">
                  <Sparkles className="mx-auto mb-2 size-4 text-gold" />
                  لم يتم ربط Supabase بعد. راجعي الإعدادات بالأسفل.
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 text-petal/70">
              <StarDoodle size={8} className="text-gold/60" />
              <HeartDoodle size={11} />
              <StarDoodle size={7} className="text-gold/60" />
            </div>
          </div>

          {!configured ? <SetupNotice className="mt-5" compact /> : null}
        </div>
      </main>

      <footer className="relative z-10 pb-8 text-center text-[10px] text-muted/60">
        A Little About You ♡ — private administration
      </footer>
    </div>
  );
}
