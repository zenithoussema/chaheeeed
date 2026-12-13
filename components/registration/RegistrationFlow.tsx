"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  Heart,
  Loader2,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import { AmbientPetals } from "@/components/decor/Ambient";
import {
  FloralDivider,
  HeartDoodle,
  Sprig,
  StarDoodle,
} from "@/components/decor/Botanical";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { OptionCard } from "@/components/ui/OptionCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  ageRangeValues,
  moodValues,
  preferredDepthValues,
  registrationSchema,
  socialPersonalityValues,
  type RegistrationFormValues,
} from "@/lib/validation/schemas";
import {
  getStoredSession,
  storeSession,
  type StoredSession,
} from "@/lib/client/session";

type StepKey = "nickname" | "ageRange" | "mood" | "social" | "depth";

const steps: Array<{
  key: StepKey;
  eyebrow: string;
  title: string;
  description: string;
  optional: boolean;
}> = [
  {
    key: "nickname",
    eyebrow: "أول شيء",
    title: "كيف تحبين أن نناديكِ؟",
    description:
      "اسم أو لقب صغير... فقط لنعرفك به داخل هذا الدفتر. ما نحتاج أكثر من ذلك.",
    optional: false,
  },
  {
    key: "ageRange",
    eyebrow: "لمحة سريعة",
    title: "الفئة العمرية",
    description:
      "تساعدنا فقط في ترتيب الأجواء. تقدري تختاري «أفضل عدم الإجابة».",
    optional: true,
  },
  {
    key: "mood",
    eyebrow: "مزاجك",
    title: "كيف تصفين مزاجك غالباً؟",
    description: "لا يوجد وصف أفضل من وصفك أنتِ.",
    optional: true,
  },
  {
    key: "social",
    eyebrow: "داخل التجمعات",
    title: "في التجمعات، أنتِ غالباً:",
    description: "كل الإجابات جميلة، وكلها تشبه شخصاً مختلفاً.",
    optional: true,
  },
  {
    key: "depth",
    eyebrow: "آخر شيء قبل البداية",
    title: "ما الذي تفضلينه في هذه الأسئلة؟",
    description:
      "حتى نعرف كيف نختار الأجواء... والإجابات كلها ستأتي في وقتها.",
    optional: true,
  },
];

const fieldByStep: Record<StepKey, keyof RegistrationFormValues | null> = {
  nickname: "nickname",
  ageRange: "ageRange",
  mood: "mood",
  social: "socialPersonality",
  depth: "preferredDepth",
};

export function RegistrationFlow() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [session, setSession] = useState<StoredSession | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    trigger,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    mode: "onTouched",
    defaultValues: {
      nickname: "",
      ageRange: "",
      mood: "",
      socialPersonality: "",
      preferredDepth: "",
    },
  });

  const nickname = watch("nickname");
  const current = steps[step];
  const progress = ((step + 1) / steps.length) * 100;

  useEffect(() => {
    setSession(getStoredSession());
  }, []);

  const optionSets = useMemo(
    () => ({
      ageRange: ageRangeValues,
      mood: moodValues,
      social: socialPersonalityValues,
      depth: preferredDepthValues,
    }),
    []
  );

  async function goNext() {
    const field = fieldByStep[current.key];
    if (field) {
      const valid = await trigger(field);
      if (!valid) return;
    }
    setStep((value) => Math.min(value + 1, steps.length - 1));
  }

  function goBack() {
    setStep((value) => Math.max(value - 1, 0));
  }

  function skipOptional() {
    const field = fieldByStep[current.key];
    if (!field) return;
    setValue(field, "", { shouldDirty: true, shouldTouch: true });
    setStep((value) => Math.min(value + 1, steps.length - 1));
  }

  async function submit(values: RegistrationFormValues) {
    setSubmitting(true);
    setBackendError(null);
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname: values.nickname,
          ageRange: values.ageRange || null,
          mood: values.mood || null,
          socialPersonality: values.socialPersonality || null,
          preferredDepth: values.preferredDepth || null,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { sessionId?: string; message?: string; error?: string }
        | null;

      if (!response.ok || !payload?.sessionId) {
        const message =
          payload?.message ||
          "تعذر بدء الجلسة. تحققي من اتصالك وحاولي مرة أخرى.";
        setBackendError(message);
        toast.error(message);
        return;
      }

      const stored: StoredSession = {
        id: payload.sessionId,
        nickname: values.nickname,
        createdAt: new Date().toISOString(),
      };
      storeSession(stored);
      setSession(stored);
      toast.success("بدأنا ♡ إجاباتك ستُحفظ أولاً بأول.");
      router.push("/questionnaire");
    } catch {
      const message =
        "تعذر الاتصال بالخادم. تأكدي من اتصالك بالإنترنت وحاولي مرة أخرى.";
      setBackendError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <AmbientPetals />

      <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
        <Logo compact />
        <div className="flex items-center gap-3">
          {session ? (
            <Link
              href="/questionnaire"
              className="hidden items-center gap-1 text-[11px] text-muted transition-colors hover:text-rosewood sm:inline-flex"
            >
              كملي رحلتك السابقة
              <ArrowLeft className="size-3" />
            </Link>
          ) : null}
          <span
            dir="ltr"
            className="rounded-full border border-line bg-card/60 px-3 py-1.5 text-[10px] tracking-[0.16em] text-muted"
          >
            {step + 1} / {steps.length}
          </span>
        </div>
      </header>

      <main
        id="main"
        className="relative z-10 mx-auto grid w-full max-w-5xl flex-1 items-start gap-8 px-5 pb-14 pt-2 sm:px-8 lg:grid-cols-[1fr_320px] lg:gap-14 lg:pt-6"
      >
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-5 flex items-center gap-3">
            <span className="text-[10px] tracking-[0.22em] text-muted">
              قبل ما نبدأ
            </span>
            <span className="h-px flex-1 bg-line" />
            <span className="text-[10px] text-muted">
              {Math.round(progress)}%
            </span>
          </div>
          <ProgressBar value={progress} />

          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (step < steps.length - 1) {
                void goNext();
              } else {
                void handleSubmit(submit)();
              }
            }}
            className="mt-6"
          >
            <div className="relative overflow-hidden rounded-4xl border border-line bg-card/80 p-6 shadow-soft sm:p-9">
              <div className="absolute -left-8 -top-10 h-36 w-36 rounded-full blob-blush opacity-60 blur-xl" />
              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] tracking-[0.24em] text-rosewood/80">
                    {current.eyebrow}
                  </p>
                  {current.optional ? (
                    <span className="rounded-full bg-blush/40 px-2.5 py-1 text-[10px] text-muted">
                      اختياري
                    </span>
                  ) : null}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.key}
                    initial={reduce ? false : { opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduce ? undefined : { opacity: 0, x: -18 }}
                    transition={{ duration: 0.32, ease: "easeOut" }}
                  >
                    <h1 className="mt-3 text-[1.45rem] font-semibold leading-9 text-ink sm:text-2xl sm:leading-10">
                      {current.title}
                    </h1>
                    <p className="mt-2.5 text-[13px] leading-7 text-muted">
                      {current.description}
                    </p>

                    <div className="mt-6">
                      {current.key === "nickname" ? (
                        <div>
                          <label
                            htmlFor="nickname"
                            className="mb-2 block text-xs text-muted"
                          >
                            الاسم أو اللقب
                          </label>
                          <input
                            id="nickname"
                            autoFocus
                            autoComplete="nickname"
                            maxLength={60}
                            placeholder="مثلاً: نورة، نونو، أو أي شيء تحبينه..."
                            className="input-soft text-center text-lg"
                            aria-invalid={Boolean(errors.nickname)}
                            {...register("nickname")}
                          />
                          {errors.nickname ? (
                            <p className="mt-2 text-xs text-[#A45C5C]">
                              {errors.nickname.message}
                            </p>
                          ) : (
                            <p className="mt-2 text-[11px] leading-5 text-muted/80">
                              نطلب اسماً فقط لنعرفك به. لا نطلب اسمك الكامل.
                            </p>
                          )}
                          <div className="mt-5 flex items-center justify-center gap-2 text-petal/70">
                            <StarDoodle size={10} />
                            <HeartDoodle size={11} />
                            <StarDoodle size={8} />
                          </div>
                        </div>
                      ) : null}

                      {current.key === "ageRange" ? (
                        <Controller
                          name="ageRange"
                          control={control}
                          render={({ field }) => (
                            <div className="space-y-2.5">
                              {optionSets.ageRange.map((option, index) => (
                                <OptionCard
                                  key={option}
                                  label={option}
                                  index={index}
                                  selected={field.value === option}
                                  onClick={() =>
                                    field.onChange(
                                      field.value === option ? "" : option
                                    )
                                  }
                                />
                              ))}
                            </div>
                          )}
                        />
                      ) : null}

                      {current.key === "mood" ? (
                        <Controller
                          name="mood"
                          control={control}
                          render={({ field }) => (
                            <div className="space-y-2.5">
                              {optionSets.mood.map((option, index) => (
                                <OptionCard
                                  key={option}
                                  label={option}
                                  index={index}
                                  selected={field.value === option}
                                  onClick={() =>
                                    field.onChange(
                                      field.value === option ? "" : option
                                    )
                                  }
                                />
                              ))}
                            </div>
                          )}
                        />
                      ) : null}

                      {current.key === "social" ? (
                        <Controller
                          name="socialPersonality"
                          control={control}
                          render={({ field }) => (
                            <div className="space-y-2.5">
                              {optionSets.social.map((option, index) => (
                                <OptionCard
                                  key={option}
                                  label={option}
                                  index={index}
                                  selected={field.value === option}
                                  onClick={() =>
                                    field.onChange(
                                      field.value === option ? "" : option
                                    )
                                  }
                                />
                              ))}
                            </div>
                          )}
                        />
                      ) : null}

                      {current.key === "depth" ? (
                        <div>
                          <Controller
                            name="preferredDepth"
                            control={control}
                            render={({ field }) => (
                              <div className="space-y-2.5">
                                {optionSets.depth.map((option, index) => (
                                  <OptionCard
                                    key={option}
                                    label={option}
                                    index={index}
                                    selected={field.value === option}
                                    onClick={() =>
                                      field.onChange(
                                        field.value === option ? "" : option
                                      )
                                    }
                                  />
                                ))}
                              </div>
                            )}
                          />

                          <div className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-line/70 bg-[#FBF5EF] px-4 py-3 text-[11px] leading-6 text-muted">
                            <LockKeyhole className="size-3.5 shrink-0 text-rosewood/70" />
                            إجاباتك تُحفظ أولاً بأول، وتقدري ترجعي وتعدّلي أي إجابة.
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {backendError ? (
                  <div className="mt-5 rounded-2xl border border-[#D8B4B4] bg-[#FBEDED] px-4 py-3 text-[12px] leading-6 text-[#8F4D4D]">
                    {backendError}
                  </div>
                ) : null}

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    {step > 0 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={goBack}
                        disabled={submitting}
                      >
                        <ChevronLeft className="size-4 rotate-180" />
                        رجوع
                      </Button>
                    ) : (
                      <Link
                        href="/begin"
                        className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12px] text-muted transition-colors hover:text-ink"
                      >
                        <ChevronLeft className="size-4 rotate-180" />
                        الوردة
                      </Link>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {current.optional && current.key !== "depth" ? (
                      <button
                        type="button"
                        onClick={skipOptional}
                        className="rounded-full px-3 py-2 text-[11px] text-muted transition-colors hover:bg-blush/30 hover:text-ink"
                      >
                        تخطي
                      </button>
                    ) : null}

                    {step < steps.length - 1 ? (
                      <Button type="submit" size="md">
                        التالي
                        <ArrowLeft className="size-4" />
                      </Button>
                    ) : (
                      <Button
                        type="submit"
                        size="md"
                        loading={submitting}
                        disabled={!nickname.trim() || submitting}
                      >
                        {submitting ? "نبدأ..." : "يلا نبدأ ♡"}
                        {!submitting ? <Heart className="size-4" /> : null}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </form>

          <p className="mt-5 flex items-center justify-center gap-2 text-center text-[10px] leading-5 text-muted/80">
            <LockKeyhole className="size-3" />
            لا توجد صفحة عامة لإجاباتك. كل شيء يبقى خاصاً.
          </p>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-8 rounded-3xl border border-line bg-card/40 p-6">
            <div className="flex items-center gap-2 text-rosewood">
              <Sparkles className="size-4" strokeWidth={1.6} />
              <p className="text-[11px] tracking-[0.18em]">قبل البداية</p>
            </div>
            <p className="mt-3 font-display text-xl italic leading-8 text-ink" dir="ltr">
              &ldquo;Some stories begin with a small hello.&rdquo;
            </p>
            <FloralDivider className="my-5" />
            <div className="space-y-4 text-[12px] leading-6 text-muted">
              <div className="flex items-start gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-petal" />
                <p>التسجيل خفيف: اسم، وكم لمحة عنك إن حبيتِ.</p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-petal" />
                <p>بعدها تبدأ الأسئلة: سؤال واحد على الشاشة.</p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-sage" />
                <p>إجاباتك تُحفظ تلقائياً، وتقدري ترجعي في أي وقت.</p>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between">
              <Sprig className="h-20 w-12 opacity-40" />
              <div className="text-left">
                <p dir="ltr" className="font-display text-[10px] italic text-muted">
                  with care
                </p>
                <HeartDoodle size={14} className="ml-auto mt-1 text-petal/70" />
              </div>
            </div>
          </div>
        </aside>
      </main>

      <footer className="relative z-10 pb-6 text-center">
        <p className="inline-flex items-center gap-2 text-[10px] tracking-[0.18em] text-muted/60">
          <ArrowRight className="size-3" />
          خطوة صغيرة، ثم نبدأ
        </p>
      </footer>
    </div>
  );
}
