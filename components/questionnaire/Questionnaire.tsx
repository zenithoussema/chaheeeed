"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  FastForward,
  Home,
  RotateCcw,
  Save,
  Sparkles,
} from "lucide-react";
import { AmbientPetals } from "@/components/decor/Ambient";
import { FloralDivider, Sprig } from "@/components/decor/Botanical";
import { AutosaveIndicator, type SaveStatus } from "@/components/questionnaire/AutosaveIndicator";
import { CategoryIntro } from "@/components/questionnaire/CategoryIntro";
import { FlirtingNote } from "@/components/questionnaire/FlirtingNote";
import { Intermission } from "@/components/questionnaire/Intermission";
import {
  MomentChoice,
  MomentEnvelope,
  MomentFlowers,
} from "@/components/questionnaire/Moments";
import { QuestionScreen } from "@/components/questionnaire/QuestionScreen";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  categories,
  questionsByCategory,
  TOTAL_QUESTIONS,
} from "@/lib/questions/data";
import { flirtingPopups } from "@/lib/questions/flirting";
import {
  clampStepIndex,
  findResumeStepIndex,
  flowSteps,
} from "@/lib/questions/steps";
import {
  clearDraft,
  clearStoredSession,
  getDraft,
  getLastStep,
  getMoments,
  getSeenPopups,
  getStoredSession,
  markPopupSeen,
  saveDraft,
  saveMoment,
  setLastStep,
  storeSession,
  type LocalDraftAnswer,
  type LocalMoments,
  type StoredSession,
} from "@/lib/client/session";
import type {
  AnswerValue,
  ParticipantProfile,
  SessionPayload,
  Submission,
} from "@/types";

type LoadState = "loading" | "ready" | "missing" | "error" | "unconfigured";
type AnswerMap = Record<string, LocalDraftAnswer>;

function hasAnswer(answer: LocalDraftAnswer | undefined): boolean {
  if (!answer) return false;
  if (answer.skipped) return true;
  if (Array.isArray(answer.value)) return answer.value.length > 0;
  return typeof answer.value === "string" && answer.value.trim().length > 0;
}

function isAnswered(answer: LocalDraftAnswer | undefined): boolean {
  if (!answer || answer.skipped) return false;
  if (Array.isArray(answer.value)) return answer.value.length > 0;
  return typeof answer.value === "string" && answer.value.trim().length > 0;
}

export function Questionnaire() {
  const router = useRouter();
  const reduce = useReducedMotion();

  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [session, setSession] = useState<StoredSession | null>(null);
  const [profile, setProfile] = useState<ParticipantProfile | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [dirtyCount, setDirtyCount] = useState(0);
  const [index, setIndex] = useState(0);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [skippingCategory, setSkippingCategory] = useState(false);
  const [popup, setPopup] = useState<{ id: string; message: string } | null>(null);
  const [moments, setMoments] = useState<LocalMoments>({});

  const answersRef = useRef<AnswerMap>({});
  const dirtyRef = useRef<Set<string>>(new Set());
  const timersRef = useRef<Map<string, number>>(new Map());
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const sessionRef = useRef<StoredSession | null>(null);

  const step = flowSteps[clampStepIndex(index)];

  const counts = useMemo(() => {
    let answered = 0;
    let skipped = 0;
    for (const answer of Object.values(answers)) {
      if (!hasAnswer(answer)) continue;
      if (answer.skipped) skipped += 1;
      else if (isAnswered(answer)) answered += 1;
    }
    return {
      answered,
      skipped,
      resolved: answered + skipped,
    };
  }, [answers]);

  const progress = (counts.resolved / TOTAL_QUESTIONS) * 100;

  const persistDraft = useCallback(
    (nextAnswers: AnswerMap, dirty: Set<string>) => {
      if (!sessionRef.current) return;
      saveDraft(sessionRef.current.id, {
        answers: nextAnswers,
        dirty: Array.from(dirty),
      });
    },
    []
  );

  const markDirty = useCallback((questionId: string) => {
    const next = new Set(dirtyRef.current);
    next.add(questionId);
    dirtyRef.current = next;
    setDirtyCount(next.size);
  }, []);

  const clearDirty = useCallback((questionId: string) => {
    const next = new Set(dirtyRef.current);
    next.delete(questionId);
    dirtyRef.current = next;
    setDirtyCount(next.size);
  }, []);

  const commit = useCallback(
    (questionId: string, snapshot: LocalDraftAnswer) => {
      const activeSession = sessionRef.current;
      if (!activeSession) return;

      setSaveStatus("saving");
      queueRef.current = queueRef.current.then(async () => {
        try {
          const response = await fetch(
            `/api/session/${activeSession.id}/answers`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                questionId,
                value: snapshot.value,
                skipped: snapshot.skipped,
              }),
              keepalive: true,
            }
          );

          if (!response.ok) {
            const payload = (await response.json().catch(() => null)) as
              | { message?: string }
              | null;
            throw new Error(payload?.message ?? "تعذر حفظ الإجابة.");
          }

          const current = answersRef.current[questionId];
          if (current && current.savedAt === snapshot.savedAt) {
            const nextAnswers = {
              ...answersRef.current,
              [questionId]: { ...current, savedAt: Date.now() },
            };
            answersRef.current = nextAnswers;
            setAnswers(nextAnswers);
            clearDirty(questionId);
            persistDraft(nextAnswers, dirtyRef.current);
          }

          setSaveStatus("saved");
          setSaveError(null);
        } catch (error) {
          setSaveStatus("error");
          setSaveError(
            error instanceof Error
              ? error.message
              : "تعذر حفظ الإجابة. إجاباتك محفوظة على جهازك."
          );
        }
      });
    },
    [clearDirty, persistDraft]
  );

  const applyAnswer = useCallback(
    (
      questionId: string,
      value: AnswerValue,
      skipped: boolean,
      savedAt: number
    ) => {
      const nextAnswers = {
        ...answersRef.current,
        [questionId]: { value, skipped, savedAt },
      };
      answersRef.current = nextAnswers;
      setAnswers(nextAnswers);
      markDirty(questionId);
      persistDraft(nextAnswers, dirtyRef.current);
    },
    [markDirty, persistDraft]
  );

  const scheduleSave = useCallback(
    (questionId: string) => {
      const existing = timersRef.current.get(questionId);
      if (existing) window.clearTimeout(existing);
      const timer = window.setTimeout(() => {
        timersRef.current.delete(questionId);
        const snapshot = answersRef.current[questionId];
        if (snapshot) commit(questionId, snapshot);
      }, 750);
      timersRef.current.set(questionId, timer);
    },
    [commit]
  );

  const flushQuestion = useCallback(
    (questionId: string) => {
      const timer = timersRef.current.get(questionId);
      if (timer) {
        window.clearTimeout(timer);
        timersRef.current.delete(questionId);
      }
      const snapshot = answersRef.current[questionId];
      if (snapshot && dirtyRef.current.has(questionId)) {
        commit(questionId, snapshot);
      }
    },
    [commit]
  );

  const syncDirty = useCallback(() => {
    const ids = Array.from(dirtyRef.current);
    if (ids.length === 0) {
      setSaveStatus("saved");
      return;
    }
    setSaveError(null);
    setSaveStatus("saving");
    for (const questionId of ids) {
      const snapshot = answersRef.current[questionId];
      if (snapshot) commit(questionId, snapshot);
    }
  }, [commit]);

  const load = useCallback(async () => {
    setLoadState("loading");
    setLoadError(null);
    const stored = getStoredSession();
    if (!stored) {
      router.replace("/register");
      return;
    }
    setSession(stored);
    sessionRef.current = stored;
    setMoments(getMoments(stored.id));

    try {
      const response = await fetch(`/api/session/${stored.id}`, {
        cache: "no-store",
      });

      if (response.status === 503) {
        setLoadState("unconfigured");
        return;
      }
      if (response.status === 404) {
        setLoadState("missing");
        return;
      }
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { message?: string }
          | null;
        throw new Error(payload?.message ?? "تعذر تحميل الجلسة.");
      }

      const data = (await response.json()) as SessionPayload;
      setProfile(data.profile);
      setSubmission(data.submission);
      storeSession({
        id: data.profile.sessionId,
        nickname: data.profile.nickname,
        createdAt: data.profile.createdAt,
      });

      const merged: AnswerMap = {};
      for (const answer of data.answers) {
        merged[answer.questionId] = {
          value: answer.value,
          skipped: answer.skipped,
          savedAt: Date.parse(answer.updatedAt) || 0,
        };
      }

      const draft = getDraft(stored.id);
      const dirty = new Set<string>();
      if (draft) {
        for (const [questionId, draftAnswer] of Object.entries(
          draft.answers
        )) {
          const existing = merged[questionId];
          if (!existing || draftAnswer.savedAt > existing.savedAt) {
            merged[questionId] = draftAnswer;
            dirty.add(questionId);
          } else if (draft.dirty.includes(questionId)) {
            dirty.add(questionId);
          }
        }
      }

      answersRef.current = merged;
      setAnswers(merged);
      dirtyRef.current = dirty;
      setDirtyCount(dirty.size);

      const lastStep = getLastStep(stored.id);
      const initialIndex =
        lastStep !== null
          ? clampStepIndex(lastStep)
          : findResumeStepIndex(merged);
      setIndex(initialIndex);
      setLoadState("ready");

      if (dirty.size > 0) {
        // Flush anything that could not be synced previously.
        window.setTimeout(() => {
          setSaveStatus("saving");
          for (const questionId of dirty) {
            const snapshot = merged[questionId];
            if (snapshot) commit(questionId, snapshot);
          }
        }, 450);
      } else if (data.answers.length > 0) {
        setSaveStatus("saved");
      }
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "تعذر الاتصال بالخادم. تحققي من اتصالك."
      );
      setLoadState("error");
    }
  }, [commit, router]);

  useEffect(() => {
    void load();
    return () => {
      for (const timer of timersRef.current.values()) {
        window.clearTimeout(timer);
      }
    };
  }, [load]);

  useEffect(() => {
    if (!session) return;
    setLastStep(session.id, index);
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }, [index, session, reduce]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (dirtyRef.current.size > 0) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        for (const [questionId, timer] of timersRef.current) {
          window.clearTimeout(timer);
          const snapshot = answersRef.current[questionId];
          if (snapshot) commit(questionId, snapshot);
          timersRef.current.delete(questionId);
        }
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [commit]);

  useEffect(() => {
    if (loadState !== "ready" || !session) return;
    if (step.kind !== "question") return;
    const popupConfig = flirtingPopups.find(
      (item) => item.questionNumber === step.question.number
    );
    if (!popupConfig) return;
    const seen = getSeenPopups(session.id);
    if (seen.includes(popupConfig.id)) return;
    markPopupSeen(session.id, popupConfig.id);
    const timer = window.setTimeout(() => {
      setPopup({ id: popupConfig.id, message: popupConfig.message });
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [index, loadState, session, step]);

  function updateAnswer(value: AnswerValue, immediate = false) {
    if (step.kind !== "question") return;
    const questionId = step.question.id;
    const savedAt = Date.now();
    applyAnswer(questionId, value, false, savedAt);
    if (immediate) {
      const snapshot = { value, skipped: false, savedAt };
      commit(questionId, snapshot);
    } else {
      scheduleSave(questionId);
    }
  }

  function flushCurrent() {
    if (step.kind !== "question") return;
    flushQuestion(step.question.id);
  }

  function goTo(nextIndex: number) {
    flushCurrent();
    setIndex(clampStepIndex(nextIndex));
  }

  function goNext() {
    goTo(index + 1);
  }

  function goPrevious() {
    goTo(index - 1);
  }

  function skipQuestion() {
    if (step.kind !== "question") return;
    const savedAt = Date.now();
    applyAnswer(step.question.id, null, true, savedAt);
    commit(step.question.id, { value: null, skipped: true, savedAt });
    toast("تم تخطي السؤال — تقدرين ترجعي له في أي وقت.", {
      duration: 2200,
    });
    setIndex((value) => clampStepIndex(value + 1));
  }

  async function skipCategory() {
    if (step.kind !== "intro" || !session) return;
    const category = step.category;
    const categoryQuestions = questionsByCategory.get(category.id) ?? [];
    setSkippingCategory(true);
    try {
      const response = await fetch(
        `/api/session/${session.id}/skip-category`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ categoryId: category.id }),
        }
      );
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { message?: string }
          | null;
        throw new Error(payload?.message ?? "تعذر تخطي القسم.");
      }

      const savedAt = Date.now();
      const nextAnswers = { ...answersRef.current };
      for (const question of categoryQuestions) {
        nextAnswers[question.id] = { value: null, skipped: true, savedAt };
        const timer = timersRef.current.get(question.id);
        if (timer) window.clearTimeout(timer);
        timersRef.current.delete(question.id);
        clearDirty(question.id);
      }
      answersRef.current = nextAnswers;
      setAnswers(nextAnswers);
      persistDraft(nextAnswers, dirtyRef.current);

      const nextIntro = flowSteps.findIndex(
        (candidate, candidateIndex) =>
          candidateIndex > index &&
          candidate.kind === "intro" &&
          candidate.category.id > category.id
      );
      toast.success("تخطينا هذا القسم، ونكمل براحتنا ♡");
      setIndex(nextIntro > -1 ? nextIntro : clampStepIndex(index + 1));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "تعذر تخطي القسم."
      );
    } finally {
      setSkippingCategory(false);
    }
  }

  async function finish() {
    if (!session || finishing) return;
    flushCurrent();
    setFinishing(true);
    setSaveStatus("saving");

    for (const [questionId, timer] of timersRef.current) {
      window.clearTimeout(timer);
      const snapshot = answersRef.current[questionId];
      if (snapshot) commit(questionId, snapshot);
      timersRef.current.delete(questionId);
    }
    for (const questionId of dirtyRef.current) {
      const snapshot = answersRef.current[questionId];
      if (snapshot) commit(questionId, snapshot);
    }

    try {
      await queueRef.current;
      if (dirtyRef.current.size > 0) {
        throw new Error(
          "بعض الإجابات لم تُحفظ بعد. تحققي من اتصالك وجرّبي مرة أخرى."
        );
      }

      const response = await fetch(`/api/session/${session.id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { message?: string }
          | null;
        throw new Error(payload?.message ?? "تعذر إنهاء الرحلة.");
      }

      clearDraft(session.id);
      toast.success("تم حفظ كل شيء ♡");
      router.push("/complete");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "تعذر إنهاء الرحلة.";
      toast.error(message);
      setSaveStatus("error");
      setSaveError(message);
      setFinishing(false);
    }
  }

  function retry() {
    syncDirty();
  }

  function handleMomentPick(key: keyof LocalMoments, value: string) {
    if (!session) return;
    saveMoment(session.id, key, value);
    setMoments((current) => ({ ...current, [key]: value }));
  }

  if (loadState === "loading") {
    return <QuestionnaireLoading />;
  }

  if (loadState === "missing") {
    return (
      <StateCard
        title="لم نجد جلستك"
        description="ربما انتهت الجلسة أو تغيّر المتصفح. نقدروا نبدأ من جديد، وكل شيء سيكون بخير."
        action={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link href="/register" className={buttonClasses()}>
              يلا نبدأ من جديد
            </Link>
            <Link
              href="/"
              className={buttonClasses({ variant: "outline" })}
            >
              الصفحة الرئيسية
            </Link>
          </div>
        }
      />
    );
  }

  if (loadState === "unconfigured") {
    return (
      <StateCard
        title="تعذر فتح الدفتر الآن"
        description="الحفظ غير متاح في هذه اللحظة. حاولي بعد قليل، أو ابدئي من الصفحة الرئيسية."
        action={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link href="/register" className={buttonClasses()}>
              حاولي مرة أخرى
            </Link>
            <Link href="/" className={buttonClasses({ variant: "outline" })}>
              الرئيسية
            </Link>
          </div>
        }
        code
      />
    );
  }

  if (loadState === "error") {
    return (
      <StateCard
        title="تعذر فتح الدفتر"
        description={
          loadError ??
          "حدث خطأ غير متوقع أثناء تحميل جلستك. إجاباتك محفوظة، حاولي مرة أخرى."
        }
        action={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button onClick={() => void load()}>
              <RotateCcw className="size-4" />
              حاولي مرة أخرى
            </Button>
            <Link href="/" className={buttonClasses({ variant: "outline" })}>
              الرئيسية
            </Link>
          </div>
        }
      />
    );
  }

  const currentCategory =
    step.kind === "question"
      ? step.category
      : step.kind === "intro" || step.kind === "intermission"
        ? step.category
        : null;

  return (
    <div className="relative min-h-[100svh] overflow-x-hidden">
      <AmbientPetals />

      <header className="sticky top-0 z-30 border-b border-line/70 bg-cream/85 backdrop-blur-md">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-8">
          <div className="flex h-16 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Logo compact />
              <span className="hidden h-4 w-px bg-line sm:block" />
              <div className="hidden min-w-0 sm:block">
                <p className="truncate text-[11px] text-muted">
                  {currentCategory
                    ? `القسم ${currentCategory.id} · ${currentCategory.title}`
                    : "لحظة بين الأسئلة"}
                </p>
                {profile ? (
                  <p className="truncate text-[10px] text-muted/70">
                    دفتر {profile.nickname}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <AutosaveIndicator status={saveStatus} />
              <Link
                href="/"
                className="grid size-8 place-items-center rounded-full border border-line bg-card/60 text-muted transition-colors hover:bg-card hover:text-ink"
                aria-label="العودة للرئيسية"
                title="العودة للرئيسية — إجاباتك تُحفظ تلقائياً"
              >
                <Home className="size-3.5" />
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3 pb-3">
            <span dir="ltr" className="text-[10px] tabular-nums text-muted">
              {counts.resolved} / {TOTAL_QUESTIONS}
            </span>
            <ProgressBar value={progress} className="flex-1" />
            <span dir="ltr" className="text-[10px] tabular-nums text-muted">
              {Math.round(progress)}%
            </span>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-24 pt-7 sm:px-8 sm:pt-10"
      >
        {saveError ? (
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#D8B4B4] bg-[#FBEDED] px-4 py-3 text-[12px] leading-6 text-[#8F4D4D] sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-start gap-2">
              <Save className="mt-1 size-3.5 shrink-0" />
              {saveError} إجاباتك محفوظة مؤقتاً على جهازك.
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={retry}
              className="shrink-0 border-[#D8B4B4] bg-transparent text-[#8F4D4D]"
            >
              إعادة المحاولة
            </Button>
          </div>
        ) : null}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step.id}
            initial={reduce ? false : { opacity: 0, x: 22 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: -22 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {step.kind === "intro" ? (
              <CategoryIntro
                category={step.category}
                questionCount={questionsByCategory.get(step.category.id)?.length ?? 0}
                totalCategories={categories.length}
                onStart={goNext}
                onSkipCategory={
                  step.category.skippable ? skipCategory : undefined
                }
                skippingCategory={skippingCategory}
              />
            ) : null}

            {step.kind === "intermission" ? (
              <Intermission
                category={step.category}
                message={step.message}
                onContinue={goNext}
              />
            ) : null}

            {step.kind === "moment" && step.moment === "flowers" ? (
              <MomentFlowers
                initialChoice={moments.flower}
                onPick={(value) => handleMomentPick("flower", value)}
                onContinue={goNext}
                onSkip={goNext}
              />
            ) : null}

            {step.kind === "moment" && step.moment === "choice" ? (
              <MomentChoice
                initialChoice={moments.littleChoice}
                onPick={(value) => handleMomentPick("littleChoice", value)}
                onContinue={goNext}
                onSkip={goNext}
              />
            ) : null}

            {step.kind === "moment" && step.moment === "envelope" ? (
              <MomentEnvelope onContinue={goNext} onSkip={goNext} />
            ) : null}

            {step.kind === "question" ? (
              <div className="relative overflow-hidden rounded-4xl border border-line bg-card/80 p-5 shadow-soft sm:p-9">
                <div className="absolute -left-12 -top-16 h-40 w-40 rounded-full blob-blush opacity-50 blur-2xl" />
                <div className="relative">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-line/70 pb-4">
                    <div className="flex items-center gap-2 text-[10px] text-muted">
                      <span className="inline-flex size-5 items-center justify-center rounded-full bg-blush/50 text-[9px] text-rosewood">
                        {step.category.id}
                      </span>
                      <span>{step.category.title}</span>
                      <span className="text-line">/</span>
                      <span>{step.category.emoji}</span>
                    </div>
                    <span className="text-[10px] tabular-nums text-muted/70">
                      {step.question.number} من {TOTAL_QUESTIONS}
                    </span>
                  </div>

                  <QuestionScreen
                    key={step.question.id}
                    question={step.question}
                    value={
                      answers[step.question.id]?.value ?? null
                    }
                    skipped={Boolean(answers[step.question.id]?.skipped)}
                    onChange={(value, immediate) =>
                      updateAnswer(value, immediate)
                    }
                    onBlur={() => flushQuestion(step.question.id)}
                  />

                  <div className="mt-8 flex items-center justify-between gap-2 border-t border-line/70 pt-5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={goPrevious}
                    >
                      <ChevronRight className="size-4" />
                      السابق
                    </Button>

                    <button
                      type="button"
                      onClick={skipQuestion}
                      className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-[11px] text-muted transition-colors hover:bg-blush/30 hover:text-ink"
                    >
                      <FastForward className="size-3.5" />
                      تخطي
                    </button>

                    {step.question.number === TOTAL_QUESTIONS ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => void finish()}
                        loading={finishing}
                      >
                        أنهي الرحلة ♡
                      </Button>
                    ) : (
                      <Button type="button" size="sm" onClick={goNext}>
                        التالي
                        <ChevronLeft className="size-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 text-[10px] text-muted/70 sm:flex-row">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="size-3 text-gold/70" />
            {counts.answered} إجابة · {counts.skipped} تخطي
            {dirtyCount > 0 ? ` · ${dirtyCount} قيد الحفظ` : ""}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sprig className="h-4 w-3 opacity-50" />
            إجاباتك تُحفظ في قاعدة بيانات خاصة
          </span>
        </div>

        <div className="mt-8 flex justify-center">
          <FloralDivider className="opacity-60" />
        </div>
      </main>

      <FlirtingNote
        message={popup?.message ?? null}
        open={Boolean(popup)}
        onDismiss={() => setPopup(null)}
      />

      {finishing ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-cream/75 px-6 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="relative grid size-16 place-items-center rounded-full border border-line bg-card shadow-soft">
              <span className="absolute inset-0 animate-ping rounded-full border border-petal/40" />
              <span className="text-2xl">🌷</span>
            </div>
            <p className="text-sm text-ink">نجمع آخر التفاصيل... ♡</p>
            <p className="text-[11px] text-muted">نتأكد أن كل إجابة محفوظة.</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function QuestionnaireLoading() {
  return (
    <div className="grid min-h-[100svh] place-items-center px-6">
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="relative grid size-20 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full border border-petal/30" />
          <span className="absolute inset-2 rounded-full border border-dashed border-rosewood/30" />
          <span className="text-3xl">🌷</span>
        </div>
        <div>
          <p className="text-sm font-medium text-ink">نفتح دفترك...</p>
          <p className="mt-1 text-[11px] text-muted">
            نرجعك من حيث توقفتِ
          </p>
        </div>
        <span className="h-px w-16 bg-line" />
      </div>
    </div>
  );
}

function StateCard({
  title,
  description,
  action,
  code,
}: {
  title: string;
  description: string;
  action: React.ReactNode;
  code?: boolean;
}) {
  return (
    <div className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-5 py-14">
      <AmbientPetals />
      <div className="relative z-10 w-full max-w-lg rounded-4xl border border-line bg-card/85 p-8 text-center shadow-lift sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full border border-line bg-card text-2xl">
          ♡
        </span>
        <h1 className="mt-5 text-xl font-semibold text-ink">{title}</h1>
        <p className="mt-3 text-[13px] leading-7 text-muted">{description}</p>
        {code ? (
          <pre className="ltr mt-4 overflow-x-auto rounded-xl border border-line bg-[#FBF5EF] p-3 text-left text-[10px] leading-5 text-muted">
{`supabase db push
# or paste supabase/migrations/*.sql in the SQL editor`}
          </pre>
        ) : null}
        <div className="mt-6 flex justify-center">{action}</div>
        <div className="mt-6 flex justify-center">
          <FloralDivider className="opacity-60" />
        </div>
      </div>
    </div>
  );
}
