"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, SkipForward, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { HeartDoodle, Sprig, StarDoodle } from "@/components/decor/Botanical";
import type { Category } from "@/types";

export function CategoryIntro({
  category,
  questionCount,
  totalCategories,
  onStart,
  onSkipCategory,
  skippingCategory,
}: {
  category: Category;
  questionCount: number;
  totalCategories: number;
  onStart: () => void;
  onSkipCategory?: () => void;
  skippingCategory?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-4xl border border-line bg-card/85 px-6 py-10 text-center shadow-lift sm:px-12 sm:py-14"
    >
      <div className="absolute -right-10 -top-12 h-48 w-48 rounded-full blob-blush blur-2xl" />
      <div className="absolute -left-12 bottom-0 h-40 w-40 rounded-full bg-gold/10 blur-2xl" />

      <div className="relative">
        <p className="font-display text-[11px] uppercase tracking-[0.3em] text-muted">
          chapter {String(category.id).padStart(2, "0")} /{" "}
          {String(totalCategories).padStart(2, "0")}
        </p>

        <div className="mt-4 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-line" />
          <span className="text-2xl">{category.emoji}</span>
          <span className="h-px w-8 bg-line" />
        </div>

        <h1 className="mt-4 text-[1.7rem] font-semibold leading-[1.45] text-ink sm:text-[2.1rem]">
          {category.title}
        </h1>

        <p className="mx-auto mt-4 max-w-md text-[15px] leading-8 text-muted">
          {category.intro}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] text-muted/80">
          <span className="rounded-full border border-line bg-card/60 px-3 py-1.5">
            {questionCount} أسئلة
          </span>
          <span className="rounded-full border border-line bg-card/60 px-3 py-1.5">
            اختياري بالكامل
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-card/60 px-3 py-1.5">
            <Sparkles className="size-3 text-gold" />
            بدون ضغط
          </span>
        </div>

        <div className="mt-8 flex flex-col items-center gap-3">
          <Button onClick={onStart} size="lg" className="group min-w-[180px]">
            نبدأ هذا القسم
            <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
          </Button>

          {category.skippable && onSkipCategory ? (
            <div className="mt-1 rounded-2xl border border-dashed border-line bg-card/40 px-4 py-3">
              <p className="text-[11px] leading-6 text-muted">
                هذا القسم يتحدث عن المشاعر، وإذا ما ارتحتِ له تقدري تتخطيه
                كاملاً بدون أي مشكلة.
              </p>
              <button
                type="button"
                onClick={onSkipCategory}
                disabled={skippingCategory}
                className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-rosewood transition-colors hover:text-ink disabled:opacity-50"
              >
                <SkipForward className="size-3.5" />
                {skippingCategory
                  ? "نتخطى القسم..."
                  : "تخطي هذا القسم كاملاً"}
              </button>
            </div>
          ) : null}
        </div>

        <div className="mt-9 flex items-center justify-center gap-2 text-petal/70">
          <Sprig className="h-10 w-6 -rotate-12 opacity-50" />
          <StarDoodle size={9} className="text-gold/70" />
          <HeartDoodle size={12} />
          <StarDoodle size={7} className="text-gold/70" />
          <Sprig className="h-10 w-6 rotate-12 opacity-50" />
        </div>
      </div>
    </motion.div>
  );
}
