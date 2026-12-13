import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Home, SearchX } from "lucide-react";
import { AmbientPetals } from "@/components/decor/Ambient";
import { FloralDivider, Sprig } from "@/components/decor/Botanical";
import { Logo } from "@/components/ui/Logo";
import { buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "صفحة غير موجودة",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <AmbientPetals />

      <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
        <Logo compact />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11px] text-muted transition-colors hover:text-ink"
        >
          <Home className="size-3.5" />
          الرئيسية
        </Link>
      </header>

      <main
        id="main"
        className="relative z-10 mx-auto grid w-full max-w-3xl flex-1 place-items-center px-5 py-12 sm:px-8"
      >
        <div className="relative w-full overflow-hidden rounded-4xl border border-line bg-card/80 px-6 py-12 text-center shadow-soft sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -left-16 -top-20 h-52 w-52 rounded-full blob-blush opacity-60 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-56 w-56 rounded-full bg-gold/10 blur-2xl" />

          <div className="relative">
            <span className="mx-auto grid size-14 place-items-center rounded-full border border-line bg-[#FCF6EF] text-rosewood">
              <SearchX className="size-6" strokeWidth={1.5} />
            </span>

            <p className="mt-6 font-display text-[11px] uppercase tracking-[0.34em] text-muted">
              a page we couldn&apos;t find
            </p>

            <h1 className="mt-3 text-3xl font-semibold leading-snug text-ink sm:text-4xl">
              هذه الصفحة ليست هنا
            </h1>
            <p className="mx-auto mt-4 max-w-md text-[13.5px] leading-7 text-muted">
              ربما تغيّر الرابط، أو أن الصفحة أُغلقت بهدوء. لا بأس... دفترك
              وجميع إجاباتك ما زالت في مكانها.
            </p>

            <FloralDivider className="mx-auto my-8 max-w-[240px]" />

            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/" className={buttonClasses({ size: "md" })}>
                <ArrowLeft className="size-4" />
                العودة للرئيسية
              </Link>
              <Link
                href="/questionnaire"
                className={buttonClasses({ variant: "outline", size: "md" })}
              >
                كملي من حيث توقفتِ
              </Link>
            </div>

            <div className="mt-10 flex justify-center">
              <Sprig className="h-16 w-10 opacity-40" />
            </div>

            <p className="mt-4 font-display text-[11px] italic text-muted/80">
              404 · but your answers are safe.
            </p>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-6 text-center">
        <p className="font-display text-[10px] tracking-[0.22em] text-muted">
          A LITTLE ABOUT YOU ♡
        </p>
      </footer>
    </div>
  );
}
