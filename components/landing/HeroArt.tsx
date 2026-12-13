"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArchBouquet, Daisy, HeartDoodle, StarDoodle } from "@/components/decor/Botanical";

export function HeroArt() {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24, rotate: 1 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 1.1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-[420px] px-3 sm:px-0"
      aria-hidden="true"
    >
      <div className="absolute -left-5 top-16 h-52 w-52 rounded-full blob-blush blur-2xl" />
      <div className="absolute -right-8 bottom-20 h-40 w-40 rounded-full bg-gold/10 blur-2xl" />

      <div className="relative aspect-[4/5] overflow-hidden rounded-t-[14rem] rounded-b-[2.5rem] border border-rosewood/20 bg-card shadow-lift">
        <div className="absolute inset-3 rounded-t-[13rem] rounded-b-[2rem] border border-dashed border-rosewood/15" />
        <div className="absolute inset-x-0 top-0 h-full bg-[radial-gradient(circle_at_50%_20%,rgba(232,213,209,0.55),transparent_60%)]" />

        <div className="absolute inset-x-8 top-16 text-center">
          <p className="font-display text-[10px] uppercase tracking-[0.3em] text-muted/80">
            pressed flowers &amp; quiet thoughts
          </p>
          <span className="mx-auto mt-3 block h-px w-12 bg-rosewood/20" />
        </div>

        <motion.div
          animate={reduce ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-x-0 bottom-[-2%] top-[13%] flex items-end justify-center"
        >
          <ArchBouquet className="h-[96%] w-auto opacity-95" />
        </motion.div>

        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-card via-card/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-6 px-8 text-center">
          <p className="font-display text-lg italic text-rosewood">
            to someone with a lovely soul
          </p>
          <p className="mt-1 text-[10px] tracking-[0.24em] text-muted">
            WITH CURIOSITY, ALWAYS
          </p>
        </div>

        <StarDoodle
          size={18}
          className="absolute left-8 top-28 text-gold/60"
        />
        <StarDoodle
          size={10}
          className="absolute right-10 top-44 text-petal/70"
        />
        <HeartDoodle
          size={15}
          className="absolute right-12 bottom-36 text-petal/60"
        />
      </div>

      {/* A little note tucked behind the arch */}
      <motion.div
        initial={reduce ? false : { opacity: 0, x: -18, rotate: -8 }}
        animate={{ opacity: 1, x: 0, rotate: -6 }}
        transition={{ duration: 1, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -left-5 bottom-20 hidden w-[168px] rounded-2xl border border-line bg-[#FBF4EC] p-4 shadow-soft sm:block"
      >
        <span className="absolute -top-2 left-1/2 h-4 w-16 -translate-x-1/2 rotate-2 bg-blush/60" />
        <Daisy className="mx-auto h-14 w-14 opacity-90" />
        <p className="mt-2 text-center font-display text-[13px] italic leading-5 text-ink">
          a small journal
          <br />
          about you
        </p>
        <span className="mx-auto mt-2 block h-px w-8 bg-line" />
        <p className="mt-2 text-center text-[9px] tracking-[0.2em] text-muted">
          NO. 001
        </p>
      </motion.div>

      <motion.div
        initial={reduce ? false : { opacity: 0, x: 16, rotate: 8 }}
        animate={{ opacity: 1, x: 0, rotate: 5 }}
        transition={{ duration: 1, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -right-2 top-24 hidden rounded-full border border-line bg-card px-4 py-2 shadow-soft sm:block"
      >
        <p className="font-display text-[11px] italic text-rosewood">
          25 little questions
        </p>
      </motion.div>
    </motion.div>
  );
}
