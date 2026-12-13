"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Footprints,
  Gift,
  Mail,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  Daisy,
  HeartDoodle,
  RoseLine,
  Sprig,
  StarDoodle,
} from "@/components/decor/Botanical";
import {
  envelopeLetter,
  flowerChoices,
  littleChoices,
} from "@/lib/questions/flirting";
import { cn } from "@/lib/utils";

function MomentShell({
  eyebrow,
  children,
}: {
  eyebrow: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-xl overflow-hidden rounded-4xl border border-line bg-card/90 p-7 shadow-lift sm:p-10"
    >
      <div className="absolute -left-12 -top-16 h-44 w-44 rounded-full blob-blush opacity-70 blur-2xl" />
      <p className="relative text-center text-[10px] tracking-[0.28em] text-muted">
        {eyebrow}
      </p>
      <div className="relative mt-5">{children}</div>
    </motion.div>
  );
}

export function MomentFlowers({
  initialChoice,
  onPick,
  onContinue,
  onSkip,
}: {
  initialChoice?: string;
  onPick: (id: string) => void;
  onContinue: () => void;
  onSkip: () => void;
}) {
  const [chosen, setChosen] = useState<string | null>(initialChoice ?? null);
  const reduce = useReducedMotion();

  function choose(id: string) {
    setChosen(id);
    onPick(id);
  }

  return (
    <MomentShell eyebrow="لحظة صغيرة · بين الأقسام">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 text-petal">
          <StarDoodle size={10} className="text-gold/70" />
          <HeartDoodle size={13} />
          <StarDoodle size={8} className="text-gold/70" />
        </div>
        <h2 className="mt-3 text-xl font-semibold leading-9 text-ink sm:text-2xl">
          لو أهديتك وردة، أي واحدة تختارين؟
        </h2>
        <p className="mt-2 text-[12px] leading-6 text-muted">
          سؤال خارج الأسئلة... بس حسّيت إنه يناسب اللحظة.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-3 gap-3">
        {flowerChoices.map((flower) => {
          const selected = chosen === flower.id;
          return (
            <motion.button
              key={flower.id}
              type="button"
              onClick={() => choose(flower.id)}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              className={cn(
                "group flex flex-col items-center gap-2 rounded-3xl border px-2 py-5 transition-all duration-300",
                selected
                  ? "border-rosewood/50 bg-blush/40 shadow-soft"
                  : "border-line bg-card/50 hover:border-rosewood/25 hover:bg-card"
              )}
              aria-pressed={selected}
            >
              <span
                className={cn(
                  "grid size-16 place-items-center rounded-full border text-3xl transition-transform duration-500",
                  selected
                    ? "border-rosewood/20 bg-card"
                    : "border-line bg-card/70 group-hover:-rotate-6"
                )}
              >
                {flower.glyph}
              </span>
              <span className="text-[12px] font-medium text-ink">
                {flower.label}
              </span>
              <span className="font-display text-[9px] uppercase tracking-[0.16em] text-muted">
                {flower.english}
              </span>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {chosen ? (
          <motion.p
            key="message"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 rounded-2xl border border-line bg-[#FCF6EF] px-4 py-3 text-center text-[13px] leading-7 text-ink"
          >
            اختيار جميل... كنت أتساءل أي واحدة تناسب ذوقك.
          </motion.p>
        ) : null}
      </AnimatePresence>

      <div className="mt-7 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onSkip}
          className="text-[11px] text-muted transition-colors hover:text-ink"
        >
          تخطي اللحظة
        </button>
        <Button
          type="button"
          onClick={onContinue}
          disabled={!chosen}
          className="group"
        >
          كملي
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
        </Button>
      </div>
    </MomentShell>
  );
}

const iconMap = {
  mail: Mail,
  gift: Gift,
  footprints: Footprints,
  "message-circle": MessageCircle,
} as const;

export function MomentChoice({
  initialChoice,
  onPick,
  onContinue,
  onSkip,
}: {
  initialChoice?: string;
  onPick: (id: string) => void;
  onContinue: () => void;
  onSkip: () => void;
}) {
  const [chosen, setChosen] = useState<string | null>(initialChoice ?? null);
  const reduce = useReducedMotion();

  return (
    <MomentShell eyebrow="لحظة صغيرة · اختيار واحد">
      <div className="text-center">
        <Sparkles className="mx-auto size-5 text-gold" strokeWidth={1.4} />
        <h2 className="mt-3 text-xl font-semibold leading-9 text-ink sm:text-2xl">
          لو كان عندك الآن خيار واحد...
        </h2>
        <p className="mt-2 text-[12px] leading-6 text-muted">
          ماذا تختارين؟
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2.5">
        {littleChoices.map((choice) => {
          const Icon = iconMap[choice.icon];
          const selected = chosen === choice.id;
          return (
            <button
              key={choice.id}
              type="button"
              onClick={() => {
                setChosen(choice.id);
                onPick(choice.id);
              }}
              aria-pressed={selected}
              className={cn(
                "flex items-center gap-3 rounded-2xl border px-4 py-4 text-right transition-all duration-300",
                selected
                  ? "border-rosewood/45 bg-blush/40"
                  : "border-line bg-card/50 hover:border-rosewood/25 hover:bg-card"
              )}
            >
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-full border",
                  selected
                    ? "border-rosewood/25 bg-card text-rosewood"
                    : "border-line bg-card/70 text-muted"
                )}
              >
                <Icon className="size-4" strokeWidth={1.6} />
              </span>
              <span className="text-[12px] leading-5 text-ink">
                {choice.label}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {chosen ? (
          <motion.p
            key="message"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-line bg-[#FCF6EF] px-4 py-3 text-center text-[13px] leading-7 text-ink"
          >
            حسناً، إجابة تستحق أن أتذكرها.
            <HeartDoodle size={12} className="text-petal" />
          </motion.p>
        ) : null}
      </AnimatePresence>

      <div className="mt-7 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onSkip}
          className="text-[11px] text-muted transition-colors hover:text-ink"
        >
          تخطي اللحظة
        </button>
        <Button type="button" onClick={onContinue} disabled={!chosen}>
          كملي
          <ArrowLeft className="size-4" />
        </Button>
      </div>
    </MomentShell>
  );
}

export function MomentEnvelope({
  onContinue,
  onSkip,
}: {
  onContinue: () => void;
  onSkip: () => void;
}) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  return (
    <MomentShell eyebrow="لحظة صغيرة · رسالة">
      <div className="text-center">
        <h2 className="text-xl font-semibold leading-9 text-ink sm:text-2xl">
          في رسالة صغيرة لكِ...
        </h2>
        <p className="mt-2 text-[12px] leading-6 text-muted">
          لا تحتاج رداً، فقط افتحيها إذا حبيتِ.
        </p>
      </div>

      <div className="relative mx-auto mt-8 w-full max-w-[340px]">
        <div className="absolute -inset-6 rounded-full blob-blush opacity-50 blur-2xl" />

        <motion.div
          layout
          className="relative overflow-hidden rounded-2xl border border-line bg-[#FBF0E4] shadow-soft"
        >
          <div className="absolute inset-x-0 top-0 z-10">
            <motion.div
              animate={{ rotateX: open ? -165 : 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "top center", transformStyle: "preserve-3d" }}
              className="relative h-0 w-full border-x-[170px] border-t-[100px] border-x-transparent border-t-[#F3E2D3] sm:border-x-[170px]"
            >
              <span className="absolute -top-[88px] left-1/2 grid size-10 -translate-x-1/2 place-items-center rounded-full border border-rosewood/20 bg-[#FCF6EF] shadow-sm">
                <span className="font-display text-[13px] text-rosewood">A</span>
              </span>
            </motion.div>
          </div>

          <div className="relative z-0 px-6 pb-7 pt-[92px]">
            <AnimatePresence mode="wait">
              {open ? (
                <motion.div
                  key="letter"
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                  className="letter-lines rounded-xl bg-card/75 px-4 py-3"
                >
                  <p className="text-[13px] leading-8 text-ink">
                    {envelopeLetter}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-petal">
                    <HeartDoodle size={12} />
                    <StarDoodle size={9} className="text-gold/70" />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="closed"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="pb-6 text-center"
                >
                  <p className="font-display text-[13px] italic text-muted">
                    sealed with a little curiosity
                  </p>
                  <div className="mt-4 flex items-center justify-center gap-2 text-petal/70">
                    <Sprig className="h-8 w-5 -rotate-12" />
                    <StarDoodle size={8} className="text-gold/70" />
                    <Sprig className="h-8 w-5 rotate-12" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {!open ? (
        <div className="mt-7 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onSkip}
            className="text-[11px] text-muted transition-colors hover:text-ink"
          >
            تخطي اللحظة
          </button>
          <Button type="button" onClick={() => setOpen(true)}>
            افتحي الرسالة
            <Mail className="size-4" />
          </Button>
        </div>
      ) : (
        <div className="mt-7 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">
            <RoseLine className="h-6 w-6" />
            رسالة صغيرة، بلا توقيع
          </span>
          <Button type="button" onClick={onContinue}>
            كملي
            <ArrowLeft className="size-4" />
          </Button>
        </div>
      )}
    </MomentShell>
  );
}
