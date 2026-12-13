"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { HeartDoodle, RoseLine, StarDoodle } from "@/components/decor/Botanical";
import type { Category } from "@/types";

export function Intermission({
  category,
  message,
  onContinue,
}: {
  category: Category;
  message: string;
  onContinue: () => void;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 18, rotate: -0.4 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-xl"
    >
      <div className="relative overflow-hidden rounded-3xl border border-line bg-[#FCF6EF] p-7 shadow-note sm:p-9">
        <span className="absolute -top-1 right-8 h-3 w-24 rotate-1 bg-blush/50" />
        <div className="absolute left-5 top-5 opacity-30">
          <RoseLine className="h-16 w-16" />
        </div>

        <div className="relative pt-4">
          <p className="text-[10px] tracking-[0.26em] text-muted">
            ملاحظة صغيرة · بعد {category.title}
          </p>

          <p className="mt-5 text-lg leading-[2.1] text-ink sm:text-xl sm:leading-[2.1]">
            &ldquo;{message}&rdquo;
          </p>

          <div className="mt-6 flex items-center gap-2 text-[11px] text-muted">
            <span className="h-px w-8 bg-line" />
            <span dir="ltr" className="font-display italic">a small note</span>
            <HeartDoodle size={11} className="text-petal" />
          </div>

          <div className="mt-8 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onContinue}
              className="group inline-flex items-center gap-2 rounded-full bg-rosewood px-6 py-3 text-sm text-card shadow-soft transition-colors hover:bg-[#7C5F64]"
            >
              كملي معي
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            </button>
            <StarDoodle size={12} className="text-gold/50" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
