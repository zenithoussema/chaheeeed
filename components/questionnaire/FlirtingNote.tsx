"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { HeartDoodle, StarDoodle } from "@/components/decor/Botanical";

export function FlirtingNote({
  message,
  open,
  onDismiss,
}: {
  message: string | null;
  open: boolean;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(onDismiss, 9000);
    return () => window.clearTimeout(timer);
  }, [open, onDismiss]);

  return (
    <AnimatePresence>
      {open && message ? (
        <motion.aside
          initial={{ opacity: 0, y: 18, x: -10 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, y: 12, x: -8 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed bottom-5 left-4 z-40 w-[calc(100%-2rem)] max-w-[310px] rounded-2xl border border-line bg-card/95 p-4 shadow-lift backdrop-blur-sm sm:bottom-7 sm:left-7"
          role="status"
        >
          <button
            type="button"
            onClick={onDismiss}
            className="absolute left-3 top-3 grid size-6 place-items-center rounded-full text-muted transition-colors hover:bg-blush/40 hover:text-ink"
            aria-label="إغلاق الرسالة"
          >
            <X className="size-3.5" />
          </button>
          <div className="flex items-start gap-2.5 pl-5">
            <HeartDoodle size={13} className="mt-1 shrink-0 text-petal" />
            <p className="text-[12px] leading-6 text-ink">{message}</p>
          </div>
          <div className="mt-2 flex items-center gap-1.5 pr-5 text-[9px] tracking-[0.18em] text-muted/70">
            <StarDoodle size={7} className="text-gold/60" />
            ملاحظة عابرة
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
