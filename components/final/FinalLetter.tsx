"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Heart,
  Home,
  Mail,
  RotateCcw,
} from "lucide-react";
import { AmbientPetals } from "@/components/decor/Ambient";
import {
  Daisy,
  FloralDivider,
  HeartDoodle,
  RoseLine,
  Sprig,
  StarDoodle,
} from "@/components/decor/Botanical";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { finalLetter, finalSignature } from "@/lib/questions/flirting";
import {
  clearDraft,
  getStoredSession,
  storeSession,
  type StoredSession,
} from "@/lib/client/session";
import type { ParticipantProfile, SessionPayload, Submission } from "@/types";

type State =
  | { kind: "loading" }
  | { kind: "ready"; profile: ParticipantProfile; submission: Submission }
  | { kind: "incomplete"; profile: ParticipantProfile }
  | { kind: "missing" }
  | { kind: "error"; message: string };

const celebrationPetals = Array.from({ length: 14 }).map((_, index) => ({
  x: (index % 2 === 0 ? 1 : -1) * (20 + ((index * 37) % 120)),
  y: -40 - ((index * 53) % 160),
  rotate: (index % 2 === 0 ? 1 : -1) * (30 + ((index * 29) % 120)),
  delay: (index % 7) * 0.04,
}));

export function FinalLetter() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [finished, setFinished] = useState(false);
  const [session, setSession] = useState<StoredSession | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const stored = getStoredSession();
      if (!stored) {
        router.replace("/");
        return;
      }
      setSession(stored);

      try {
        const response = await fetch(`/api/session/${stored.id}`, {
          cache: "no-store",
        });
        if (cancelled) return;

        if (response.status === 404) {
          setState({ kind: "missing" });
          return;
        }
        if (!response.ok) {
          throw new Error("تعذر تحميل الجلسة.");
        }

        const data = (await response.json()) as SessionPayload;
        storeSession({
          id: data.profile.sessionId,
          nickname: data.profile.nickname,
          createdAt: data.profile.createdAt,
        });

        if (data.submission.completionStatus !== "completed") {
          setState({ kind: "incomplete", profile: data.profile });
          return;
        }

        clearDraft(data.profile.sessionId);
        setState({
          kind: "ready",
          profile: data.profile,
          submission: data.submission,
        });
      } catch (error) {
        if (cancelled) return;
        setState({
          kind: "error",
          message:
            error instanceof Error
              ? error.message
              : "تعذر الاتصال بالخادم.",
        });
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (state.kind === "loading") {
    return (
      <div className="grid min-h-[100svh] place-items-center px-6">
        <div className="flex flex-col items-center gap-4">
          <div className="relative grid size-20 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full border border-petal/30" />
            <span className="text-3xl">🌷</span>
          </div>
          <p className="text-sm text-muted">نجهز آخر صفحة...</p>
        </div>
      </div>
    );
  }

  if (state.kind === "missing") {
    return (
      <SimpleMessage
        title="لم نجد هذه الرحلة"
        description="ربما انتهت الجلسة أو تغيّر المتصفح. إجاباتك في أمان إن كانت محفوظة من قبل."
        primary={{ href: "/", label: "الصفحة الرئيسية" }}
        secondary={{ href: "/begin", label: "بداية جديدة" }}
      />
    );
  }

  if (state.kind === "error") {
    return (
      <SimpleMessage
        title="تعذر فتح الصفحة"
        description={state.message}
        primary={{ href: "/", label: "الصفحة الرئيسية" }}
        secondary={{ href: "/complete", label: "حاولي مرة أخرى" }}
      />
    );
  }

  if (state.kind === "incomplete") {
    return (
      <SimpleMessage
        title="لسه ما وصلنا للنهاية"
        description={`باقي بعض الأسئلة يا ${state.profile.nickname}. إجاباتك كلها محفوظة، وتقدري تكملين من نفس المكان.`}
        primary={{ href: "/questionnaire", label: "كملي رحلتك ♡" }}
        secondary={{ href: "/", label: "الصفحة الرئيسية" }}
      />
    );
  }

  const completedLabel = new Intl.DateTimeFormat("ar-SA-u-nu-latn", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(state.submission.completedAt ?? Date.now()));

  return (
    <div className="relative min-h-[100svh] overflow-hidden">
      <AmbientPetals />

      <header className="relative z-20 mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-6 sm:px-8">
        <Logo compact />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card/60 px-3 py-1.5 text-[10px] text-muted transition-colors hover:bg-card hover:text-ink"
        >
          <Home className="size-3" />
          الرئيسية
        </Link>
      </header>

      <main
        id="main"
        className="relative z-10 mx-auto w-full max-w-3xl px-5 pb-24 pt-4 sm:px-8 sm:pt-8"
      >
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-4xl border border-line bg-card/85 px-6 py-10 text-center shadow-lift sm:px-12 sm:py-14"
        >
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full blob-blush opacity-60 blur-2xl" />
          <div className="absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-gold/10 blur-2xl" />

          <div className="relative">
            <motion.span
              initial={reduce ? false : { scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 180, damping: 16 }}
              className="mx-auto grid size-16 place-items-center rounded-full border border-line bg-[#FCF6EF] text-rosewood shadow-soft"
            >
              <Check className="size-7" strokeWidth={1.8} />
            </motion.span>

            <p className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-sage/30 bg-sage/10 px-3 py-1.5 text-[10px] text-[#637257]">
              <HeartDoodle size={10} />
              تم حفظ إجاباتك بنجاح
            </p>

            <h1 className="mt-5 text-[2rem] font-semibold leading-[1.4] text-ink sm:text-[2.5rem]">
              وصلنا للنهاية!{" "}
              <span className="text-petal">♡</span>
            </h1>

            <div className="mx-auto mt-6 max-w-xl space-y-4 text-[14px] leading-8 text-ink/90 sm:text-[15px] sm:leading-9">
              <p>
                شكراً لأنك خصصتِ جزءاً من وقتك للإجابة عن هذه الأسئلة.
              </p>
              <p>
                كان الهدف بسيطاً: أن أعرف عنك أشياء أكثر، حتى التفاصيل الصغيرة
                التي ربما لا ينتبه إليها الآخرون.
              </p>
              <p>وأعتقد أن هناك أشياء كثيرة لم نكتشفها بعد...</p>
            </div>

            <FloralDivider className="my-8 opacity-70" />

            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" onClick={() => setFinished(true)}>
                انتهيت ♡
                <Heart className="size-4" />
              </Button>
              <Link
                href="/questionnaire"
                className={buttonClasses({ variant: "outline", size: "md" })}
              >
                <RotateCcw className="size-3.5" />
                راجعي إجاباتك
              </Link>
            </div>

            <p className="mt-4 text-[10px] text-muted/70">
              حُفظت الرحلة في {completedLabel}
            </p>

            <div className="mt-12">
              <p className="text-[10px] tracking-[0.26em] text-muted">
                A LAST LITTLE THING
              </p>

              <div className="relative mx-auto mt-5 max-w-md">
                <div className="absolute -inset-5 rounded-full blob-blush opacity-40 blur-2xl" />
                <motion.div
                  layout
                  className="relative overflow-hidden rounded-3xl border border-line bg-[#FBF0E4] shadow-soft"
                >
                  <div className="absolute inset-x-0 top-0 z-10">
                    <motion.div
                      animate={{ rotateX: envelopeOpen ? -168 : 0 }}
                      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        transformOrigin: "top center",
                        transformStyle: "preserve-3d",
                      }}
                      className="h-24 w-full bg-[#F2E1D1] [clip-path:polygon(0_0,100%_0,50%_100%)]"
                    >
                      <span className="absolute left-1/2 top-8 grid size-9 -translate-x-1/2 place-items-center rounded-full border border-rosewood/20 bg-[#FCF6EF]">
                        <span className="font-display text-[12px] text-rosewood">
                          A
                        </span>
                      </span>
                    </motion.div>
                  </div>

                  <div className="relative z-0 px-6 pb-7 pt-24">
                    <AnimatePresence mode="wait">
                      {envelopeOpen ? (
                        <motion.div
                          key="open"
                          initial={reduce ? false : { opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2, duration: 0.6 }}
                        >
                          <div dir="ltr" className="space-y-4 text-left">
                            {finalLetter.map((line, index) => (
                              <p
                                key={index}
                                className="text-[13.5px] leading-8 text-ink sm:text-[14.5px]"
                              >
                                {line}
                              </p>
                            ))}
                          </div>
                          <p
                            dir="ltr"
                            className="mt-6 text-left font-display text-[12.5px] italic text-muted"
                          >
                            {finalSignature}
                          </p>
                          <div className="mt-4 flex items-center justify-between text-petal">
                            <Sprig className="h-8 w-5 -rotate-12 opacity-60" />
                            <HeartDoodle size={12} />
                            <StarDoodle size={9} className="text-gold/70" />
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="closed"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="pb-6 text-center"
                        >
                          <Mail className="mx-auto size-5 text-rosewood/70" strokeWidth={1.4} />
                          <p className="mt-3 font-display text-[14px] italic text-muted">
                            in this envelope, a small letter for you
                          </p>
                          <button
                            type="button"
                            onClick={() => setEnvelopeOpen(true)}
                            className="mt-4 inline-flex items-center gap-2 rounded-full border border-rosewood/25 bg-card px-5 py-2.5 text-[12px] text-rosewood transition-colors hover:bg-blush/30"
                          >
                            افتحي الرسالة
                            <Heart className="size-3.5" />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </div>
            </div>

            <div className="mt-10 flex items-center justify-center gap-2">
              <RoseLine className="h-14 w-14 opacity-60" />
              <p className="max-w-[190px] font-display text-[12px] italic leading-5 text-muted">
                thank you for letting me know a little about you.
              </p>
              <Daisy className="h-14 w-14 opacity-80" />
            </div>
          </div>
        </motion.div>

        <p className="mt-6 text-center text-[10px] leading-6 text-muted/70">
          إجاباتك محفوظة في قاعدة بيانات خاصة، ويستطيع صاحب الموقع وحده
          قراءتها.
        </p>
      </main>

      <AnimatePresence>
        {finished ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-cream/80 px-5 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="تم إنهاء الرحلة"
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-sm overflow-hidden rounded-4xl border border-line bg-card p-8 text-center shadow-lift"
            >
              <div className="relative mx-auto grid size-16 place-items-center">
                <span className="absolute inset-0 rounded-full bg-blush/50" />
                <HeartDoodle size={28} className="relative text-rosewood" />
                {celebrationPetals.map((petal, index) => (
                  <motion.span
                    key={index}
                    initial={{ opacity: 0.9, x: 0, y: 0 }}
                    animate={{
                      opacity: 0,
                      x: petal.x,
                      y: petal.y,
                      rotate: petal.rotate,
                    }}
                    transition={{
                      duration: 1.6,
                      delay: petal.delay,
                      ease: "easeOut",
                    }}
                    className="absolute left-1/2 top-1/2 size-2 rounded-[60%_40%_55%_45%] bg-petal/80"
                  />
                ))}
              </div>
              <h2 className="mt-5 text-xl font-semibold text-ink">
                كل شيء محفوظ ♡
              </h2>
              <p className="mt-2 text-[13px] leading-7 text-muted">
                شكراً لأنك وصلتِ إلى هنا. تقدري تسكري الصفحة الآن، أو ترجعي
                للبداية متى ما حبيتِ.
              </p>
              <div className="mt-6 flex flex-col gap-2">
                <Link href="/" className={buttonClasses()}>
                  <Home className="size-4" />
                  العودة للبداية
                </Link>
                <button
                  type="button"
                  onClick={() => setFinished(false)}
                  className="rounded-full px-4 py-2.5 text-[11px] text-muted transition-colors hover:bg-blush/30 hover:text-ink"
                >
                  إغلاق
                </button>
              </div>
              <div className="mt-5 flex items-center justify-center gap-2 text-petal/70">
                <StarDoodle size={8} className="text-gold/60" />
                <HeartDoodle size={11} />
                <StarDoodle size={7} className="text-gold/60" />
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function SimpleMessage({
  title,
  description,
  primary,
  secondary,
}: {
  title: string;
  description: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
}) {
  return (
    <div className="relative grid min-h-[100svh] place-items-center overflow-hidden px-5">
      <AmbientPetals />
      <div className="relative z-10 w-full max-w-lg rounded-4xl border border-line bg-card/85 p-8 text-center shadow-lift sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full border border-line bg-card text-2xl">
          ♡
        </span>
        <h1 className="mt-5 text-xl font-semibold text-ink">{title}</h1>
        <p className="mt-3 text-[13px] leading-7 text-muted">{description}</p>
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <Link href={primary.href} className={buttonClasses()}>
            {primary.label}
            <ArrowLeft className="size-4" />
          </Link>
          <Link
            href={secondary.href}
            className={buttonClasses({ variant: "outline" })}
          >
            {secondary.label}
          </Link>
        </div>
        <FloralDivider className="mt-7 opacity-60" />
      </div>
    </div>
  );
}
