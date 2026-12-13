"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Heart } from "lucide-react";
import { AmbientPetals } from "@/components/decor/Ambient";
import {
  FlowerGiftArt,
  HeartDoodle,
  Sprig,
  StarDoodle,
} from "@/components/decor/Botanical";
import { Logo } from "@/components/ui/Logo";
import { buttonClasses } from "@/components/ui/Button";
import {
  getStoredSession,
  type StoredSession,
} from "@/lib/client/session";

const petals = [
  { x: -110, y: -80, rotate: -70, delay: 0 },
  { x: 90, y: -110, rotate: 60, delay: 0.04 },
  { x: -130, y: 20, rotate: -30, delay: 0.08 },
  { x: 120, y: 30, rotate: 90, delay: 0.12 },
  { x: -60, y: -140, rotate: 20, delay: 0.16 },
  { x: 40, y: -150, rotate: -40, delay: 0.2 },
  { x: -40, y: 110, rotate: 70, delay: 0.24 },
  { x: 60, y: 120, rotate: -60, delay: 0.28 },
];

export function GiftFlower() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [accepted, setAccepted] = useState(false);
  const [session, setSession] = useState<StoredSession | null>(null);

  useEffect(() => {
    setSession(getStoredSession());
  }, []);

  useEffect(() => {
    if (!accepted) return;
    const timeout = window.setTimeout(() => router.push("/register"), 1150);
    return () => window.clearTimeout(timeout);
  }, [accepted, router]);

  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <AmbientPetals />

      <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
        <Logo compact />
        <span className="rounded-full border border-line bg-card/60 px-3 py-1.5 text-[10px] tracking-[0.2em] text-muted">
          01 · البداية
        </span>
      </header>

      <main
        id="main"
        className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 pb-16 text-center sm:px-8"
      >
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="font-display text-[11px] uppercase tracking-[0.36em] text-muted"
        >
          a small gift, just because
        </motion.p>

        <div className="relative mt-2 h-[300px] w-[270px] sm:h-[360px] sm:w-[320px]">
          <div className="absolute inset-x-8 bottom-4 h-40 rounded-full blob-blush blur-2xl" />
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.75, rotate: -5 }}
            animate={
              accepted
                ? { opacity: 0.9, scale: 1.08, rotate: 2 }
                : { opacity: 1, scale: 1, rotate: 0 }
            }
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 h-full w-full"
          >
            <motion.div
              animate={
                reduce || accepted
                  ? undefined
                  : { y: [0, -9, 0], rotate: [0, 1.2, 0] }
              }
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="h-full w-full drop-shadow-[0_24px_30px_rgba(141,110,115,0.12)]"
            >
              <FlowerGiftArt className="h-full w-full" />
            </motion.div>
          </motion.div>

          <StarDoodle
            size={15}
            className="absolute right-3 top-12 text-gold/60"
          />
          <StarDoodle
            size={10}
            className="absolute left-2 top-32 text-petal/70"
          />
          <HeartDoodle
            size={13}
            className="absolute bottom-24 right-0 text-petal/60"
          />

          <AnimatePresence>
            {accepted
              ? petals.map((petal, index) => (
                  <motion.span
                    key={index}
                    initial={{ opacity: 0.9, x: 0, y: 0, scale: 0.7, rotate: 0 }}
                    animate={{
                      opacity: 0,
                      x: petal.x,
                      y: petal.y,
                      scale: 1,
                      rotate: petal.rotate,
                    }}
                    transition={{
                      duration: 1.4,
                      delay: petal.delay,
                      ease: "easeOut",
                    }}
                    className="absolute left-1/2 top-1/2 z-20"
                  >
                    <span className="block size-3 rounded-[60%_40%_55%_45%] bg-petal/80" />
                  </motion.span>
                ))
              : null}
          </AnimatePresence>
        </div>

        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25 }}
          className="mt-4 text-2xl font-semibold text-ink sm:text-3xl"
        >
          هذه وردة صغيرة لكِ{" "}
          <span className="inline-block text-petal">🌷</span>
        </motion.h1>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.38 }}
          className="mt-4 max-w-md text-[14px] leading-8 text-muted sm:text-[15px]"
        >
          ما عندي سبب كبير لتقديمها، بس حسّيت أن بداية هذه الرحلة تستحق شيئاً
          لطيفاً.
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5 }}
          className="mt-8 flex flex-col items-center gap-4"
        >
          <button
            type="button"
            onClick={() => setAccepted(true)}
            disabled={accepted}
            className={buttonClasses({
              size: "lg",
              className: "group min-w-[190px]",
            })}
          >
            {accepted ? (
              <>
                خذيها معك
                <Heart className="size-4 fill-current" />
              </>
            ) : (
              <>
                أخذت الوردة ♡
                <span className="text-xs opacity-0 transition-opacity duration-300 group-hover:opacity-70">
                  →
                </span>
              </>
            )}
          </button>

          {session ? (
            <Link
              href="/questionnaire"
              className="inline-flex items-center gap-1.5 text-[11px] text-muted transition-colors hover:text-rosewood"
            >
              عندك رحلة بدأت من قبل؟ كملي من هنا
              <ArrowLeft className="size-3" />
            </Link>
          ) : null}
        </motion.div>
      </main>

      <div className="relative z-10 flex items-center justify-center gap-3 pb-8 text-muted/60">
        <Sprig className="h-8 w-5 -rotate-12" />
        <span className="text-[10px] tracking-[0.2em]">A LITTLE ABOUT YOU</span>
        <Sprig className="h-8 w-5 rotate-12" />
      </div>
    </div>
  );
}
