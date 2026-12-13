"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, CloudUpload } from "lucide-react";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export function AutosaveIndicator({ status }: { status: SaveStatus }) {
  const content =
    status === "saving" ? (
      <>
        <CloudUpload className="size-3.5 animate-pulse" />
        <span>يُحفظ...</span>
      </>
    ) : status === "error" ? (
      <>
        <AlertCircle className="size-3.5" />
        <span>تعذر الحفظ</span>
      </>
    ) : status === "saved" ? (
      <>
        <Check className="size-3.5" />
        <span>محفوظ ♡</span>
      </>
    ) : (
      <>
        <span className="size-1.5 rounded-full bg-sage/70" />
        <span>حفظ تلقائي</span>
      </>
    );

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] transition-colors ${
        status === "error"
          ? "border-[#D8B4B4] bg-[#FBEDED] text-[#8F4D4D]"
          : "border-line bg-card/60 text-muted"
      }`}
      aria-live="polite"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.18 }}
          className="inline-flex items-center gap-1.5"
        >
          {content}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
