"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CornerDownLeft, SkipForward, Sparkles } from "lucide-react";
import { OptionCard } from "@/components/ui/OptionCard";
import { TOTAL_QUESTIONS } from "@/lib/questions/data";
import type { AnswerValue, Question } from "@/types";
import { cn } from "@/lib/utils";

interface QuestionScreenProps {
  question: Question;
  value: AnswerValue;
  skipped: boolean;
  onChange: (value: AnswerValue, immediate?: boolean) => void;
  onBlur: () => void;
}

export function QuestionScreen({
  question,
  value,
  skipped,
  onChange,
  onBlur,
}: QuestionScreenProps) {
  const reduce = useReducedMotion();
  const options =
    question.type === "yes_no" ? ["نعم", "لا"] : question.options ?? [];
  const isMultiple = question.type === "multiple";
  const selectedArray = Array.isArray(value) ? value : [];
  const selectedSingle = typeof value === "string" ? value : "";
  const optionsSelected = isMultiple
    ? selectedArray.filter((item) => options.includes(item))
    : [];
  const customValues = isMultiple
    ? selectedArray.filter((item) => !options.includes(item))
    : typeof value === "string" && !options.includes(value)
      ? [value]
      : [];
  const customText = customValues.join("، ");

  const isText =
    question.type === "short_text" || question.type === "long_text";
  const textValue = typeof value === "string" ? value : "";
  const maxLength = question.type === "short_text" ? 160 : 2000;
  const showCounter = isText && textValue.length > maxLength * 0.65;

  function toggleMultiple(option: string) {
    const next = optionsSelected.includes(option)
      ? optionsSelected.filter((item) => item !== option)
      : [...optionsSelected, option];
    onChange([...next, ...customValues], true);
  }

  function updateCustom(text: string) {
    if (isMultiple) {
      onChange([...optionsSelected, ...(text.trim() ? [text] : [])], false);
    } else {
      onChange(text, false);
    }
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: "easeOut" }}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card/70 px-3 py-1 text-[10px] text-muted">
          <Sparkles className="size-3 text-gold" />
          السؤال {question.number} / {TOTAL_QUESTIONS}
        </span>
        {question.optional !== false ? (
          <span className="rounded-full bg-blush/35 px-2.5 py-1 text-[10px] text-muted">
            اختياري
          </span>
        ) : null}
        {skipped ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[10px] text-[#8B7152]">
            <SkipForward className="size-3" />
            تم تخطيه — تقدري تجاوبي الآن
          </span>
        ) : null}
      </div>

      <h1 className="mt-4 text-[1.55rem] font-semibold leading-[1.5] text-ink sm:text-[1.8rem] sm:leading-[1.45]">
        {question.text}
      </h1>

      {question.helper ? (
        <p className="mt-2 text-[11px] leading-6 text-muted">
          {question.helper}
        </p>
      ) : question.type === "multiple" ? (
        <p className="mt-2 text-[11px] text-muted">
          يمكنك اختيار أكثر من إجابة.
        </p>
      ) : null}

      <div className="mt-7">
        {isText ? (
          <div className="relative">
            {question.type === "long_text" ? (
              <textarea
                value={textValue}
                onChange={(event) => onChange(event.target.value, false)}
                onBlur={onBlur}
                maxLength={maxLength}
                rows={5}
                placeholder={question.placeholder ?? "اكتبي هنا، براحتك..."}
                className="input-soft min-h-[150px] resize-y bg-card/55 p-5 text-[15px] leading-8"
                aria-label={question.text}
              />
            ) : (
              <div className="relative">
                <input
                  value={textValue}
                  onChange={(event) => onChange(event.target.value, false)}
                  onBlur={onBlur}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      event.currentTarget.blur();
                    }
                  }}
                  maxLength={maxLength}
                  placeholder={question.placeholder ?? "اكتبي هنا..."}
                  className="input-soft bg-card/55 py-4 text-[15px]"
                  aria-label={question.text}
                />
                <CornerDownLeft className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/40" />
              </div>
            )}
            <div className="mt-2 flex items-center justify-between gap-3 px-1 text-[10px] text-muted/70">
              <span>يُحفظ تلقائياً عند التوقف عن الكتابة.</span>
              {showCounter ? (
                <span className={cn(textValue.length >= maxLength && "text-[#A45C5C]")}>
                  {textValue.length} / {maxLength}
                </span>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="space-y-2.5" role={isMultiple ? "group" : "radiogroup"}>
            {options.map((option, index) => {
              const selected = isMultiple
                ? optionsSelected.includes(option)
                : selectedSingle === option;
              return (
                <OptionCard
                  key={option}
                  label={option}
                  index={index}
                  multiple={isMultiple}
                  selected={selected}
                  onClick={() =>
                    isMultiple
                      ? toggleMultiple(option)
                      : onChange(
                          selectedSingle === option ? null : option,
                          true
                        )
                  }
                />
              );
            })}

            {question.allowCustom ? (
              <div className="pt-2">
                <label
                  htmlFor={`custom-${question.id}`}
                  className="mb-2 block px-1 text-[10px] tracking-wide text-muted"
                >
                  أو اكتبي إجابة أخرى...
                </label>
                <input
                  id={`custom-${question.id}`}
                  value={customText}
                  onChange={(event) => updateCustom(event.target.value)}
                  onBlur={onBlur}
                  maxLength={160}
                  placeholder="شيء من عندك..."
                  className="input-soft bg-card/35 text-[13px]"
                />
              </div>
            ) : null}
          </div>
        )}
      </div>
    </motion.div>
  );
}
