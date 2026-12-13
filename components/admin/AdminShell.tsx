"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Users,
} from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import { Logo } from "@/components/ui/Logo";
import {
  HeartDoodle,
  Sprig,
  StarDoodle,
} from "@/components/decor/Botanical";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "نظرة عامة", icon: LayoutDashboard, exact: true },
  { href: "/admin/participants", label: "المشاركات", icon: Users, exact: false },
];

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed -right-40 top-0 h-[30rem] w-[30rem] rounded-full blob-blush opacity-40 blur-3xl" />

      <aside className="fixed inset-y-0 right-0 z-30 hidden w-72 flex-col border-l border-line bg-card/55 backdrop-blur-md lg:flex">
        <div className="px-6 pb-5 pt-7">
          <Logo />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-card/70 px-2.5 py-1 text-[9px] tracking-[0.16em] text-muted">
            <LockKeyhole className="size-2.5" />
            مساحة المالك
          </div>
        </div>

        <nav className="mt-2 px-3" aria-label="لوحة المالك">
          {navItems.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "mb-1 flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] transition-all duration-300",
                  active
                    ? "bg-blush/45 text-ink shadow-[0_10px_24px_-22px_rgba(88,67,71,0.5)]"
                    : "text-muted hover:bg-card/70 hover:text-ink"
                )}
              >
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full border",
                    active
                      ? "border-rosewood/20 bg-card text-rosewood"
                      : "border-transparent text-muted"
                  )}
                >
                  <Icon className="size-3.5" strokeWidth={1.8} />
                </span>
                {item.label}
                {active ? (
                  <span className="mr-auto size-1.5 rounded-full bg-rosewood/70" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="mx-5 mt-6 rounded-2xl border border-line bg-[#FBF5EF]/80 p-4">
          <p className="font-display text-[12px] italic leading-5 text-muted" dir="ltr">
            &ldquo;The answers are safe here.&rdquo;
          </p>
          <div className="mt-3 flex items-center justify-between text-petal/70">
            <Sprig className="h-8 w-5 -rotate-12 opacity-60" />
            <HeartDoodle size={11} />
            <StarDoodle size={8} className="text-gold/60" />
          </div>
        </div>

        <div className="mt-auto border-t border-line/70 p-4">
          <p className="truncate px-2 text-[10px] text-muted">{email}</p>
          <div className="mt-2 flex items-center gap-1">
            <Link
              href="/"
              className="flex flex-1 items-center gap-2 rounded-lg px-2 py-2 text-[11px] text-muted transition-colors hover:bg-card/70 hover:text-ink"
            >
              <Home className="size-3.5" />
              الموقع
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex items-center gap-2 rounded-lg px-2 py-2 text-[11px] text-muted transition-colors hover:bg-[#FBEDED] hover:text-[#8F4D4D]"
              >
                <LogOut className="size-3.5" />
                خروج
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="lg:pr-72">
        <header className="sticky top-0 z-20 border-b border-line/70 bg-cream/85 backdrop-blur-md lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Logo compact />
            <nav className="flex items-center gap-1" aria-label="لوحة المالك">
              {navItems.map((item) => {
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "grid size-9 place-items-center rounded-full border text-muted",
                      active
                        ? "border-rosewood/20 bg-blush/45 text-ink"
                        : "border-transparent hover:bg-card/70"
                    )}
                    aria-label={item.label}
                  >
                    <Icon className="size-4" />
                  </Link>
                );
              })}
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="grid size-9 place-items-center rounded-full text-muted hover:bg-[#FBEDED] hover:text-[#8F4D4D]"
                  aria-label="تسجيل الخروج"
                >
                  <LogOut className="size-4" />
                </button>
              </form>
            </nav>
          </div>
        </header>

        <main id="main" className="relative z-10 px-4 py-6 sm:px-8 lg:px-10 lg:py-10">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
