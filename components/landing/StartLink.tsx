"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { getStoredSession, type StoredSession } from "@/lib/client/session";

export function StartLink() {
  const [session, setSession] = useState<StoredSession | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setSession(getStoredSession());
    setChecked(true);
  }, []);

  if (checked && session) {
    return (
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <Link
          href="/questionnaire"
          className={buttonClasses({ size: "lg", className: "group" })}
        >
          كملي من حيث توقفتِ
          <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
        </Link>
        <Link
          href="/begin?new=1"
          className={buttonClasses({
            variant: "ghost",
            size: "sm",
            className: "text-muted",
          })}
        >
          <RotateCcw className="size-3.5" />
          بداية جديدة
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
      <Link
        href="/begin"
        className={buttonClasses({ size: "lg", className: "group" })}
      >
        يلا نبدأ ♡
        <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
      </Link>
      <p className="text-[11px] leading-5 text-muted">
        بدون إجابات صحيحة أو خاطئة
        <br className="hidden sm:block" />
        <span className="mx-1 hidden text-line sm:inline">·</span>
        تقدري تتوقفي في أي وقت
      </p>
    </div>
  );
}
