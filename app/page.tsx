import Link from "next/link";
import {
  ArrowLeft,
  Feather,
  Heart,
  LockKeyhole,
  Mail,
  Sparkles,
} from "lucide-react";
import { AmbientPetals } from "@/components/decor/Ambient";
import {
  FloralDivider,
  HeartDoodle,
  Sprig,
  StarDoodle,
} from "@/components/decor/Botanical";
import { Entrance } from "@/components/landing/Entrance";
import { HeroArt } from "@/components/landing/HeroArt";
import { StartLink } from "@/components/landing/StartLink";
import { Logo } from "@/components/ui/Logo";

const littleNotes = [
  {
    icon: Feather,
    title: "سؤال كل مرة",
    text: "بدون استعجال. سؤال واحد على الشاشة، ومساحة كافية للتفكير.",
  },
  {
    icon: Heart,
    title: "براحتك تماماً",
    text: "تخطّي أي سؤال، أو توقفي وارجعي لاحقاً من نفس المكان.",
  },
  {
    icon: Sparkles,
    title: "تفاصيل صغيرة",
    text: "بين الأقسام، في رسائل قصيرة ووردة صغيرة... لأن البداية تستحق.",
  },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <AmbientPetals />

      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8 lg:py-8">
        <Logo />
        <div className="flex items-center gap-2">
          <Link
            href="#privacy"
            className="hidden rounded-full px-4 py-2 text-xs text-muted transition-colors hover:bg-card/70 hover:text-ink sm:inline-flex"
          >
            عن الإجابات
          </Link>
          <Link
            href="#the-journey"
            className="hidden rounded-full px-4 py-2 text-xs text-muted transition-colors hover:bg-card/70 hover:text-ink sm:inline-flex"
          >
            الرحلة
          </Link>
          <span className="hidden h-4 w-px bg-line sm:block" />
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-2 rounded-full border border-transparent px-3 py-2 text-[11px] text-muted transition-colors hover:border-line hover:bg-card/60 hover:text-ink"
          >
            <LockKeyhole className="size-3.5" />
            <span className="hidden sm:inline">دخول المالك</span>
          </Link>
        </div>
      </header>

      <main id="main" className="relative z-10">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-20 pt-6 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:pb-28 lg:pt-10">
          <div className="max-w-xl">
            <Entrance delay={0.05}>
              <div className="mb-6 flex items-center gap-3 text-[11px] tracking-[0.18em] text-muted">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card/60 px-3 py-1.5">
                  <StarDoodle size={11} className="text-gold" />
                  دفتر شخصي
                </span>
                <span className="h-px w-8 bg-line" />
                <span>٢٥ سؤالاً</span>
                <span className="hidden text-line sm:inline">/</span>
                <span className="hidden sm:inline">٣ أقسام</span>
              </div>
            </Entrance>

            <Entrance delay={0.12}>
              <h1 className="font-display text-[3.35rem] leading-[0.98] tracking-[-0.03em] text-ink sm:text-[4.4rem] lg:text-[5.1rem]">
                A Little
                <br />
                About You{" "}
                <span className="inline-block text-[0.62em] text-petal">♡</span>
              </h1>
            </Entrance>

            <Entrance delay={0.2}>
              <div className="mt-6 flex items-start gap-3">
                <span className="mt-3 hidden h-px w-10 shrink-0 bg-rosewood/30 sm:block" />
                <div>
                  <h2 className="text-xl font-semibold leading-8 text-ink sm:text-2xl sm:leading-9">
                    لأن التفاصيل الصغيرة تستحق أن تُعرف.
                  </h2>
                  <p dir="ltr" className="mt-2 text-left font-display text-sm italic tracking-wide text-muted">
                    A little journey into your world.
                  </p>
                </div>
              </div>
            </Entrance>

            <Entrance delay={0.3}>
              <div className="relative mt-9 rounded-3xl border border-line/90 bg-card/60 p-6 shadow-soft sm:p-7">
                <span className="absolute -top-3 right-6 inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1 text-[10px] text-muted">
                  <Mail className="size-3 text-rosewood/70" />
                  رسالة البداية
                </span>
                <p className="text-sm font-semibold text-rosewood">مرحباً بكِ!</p>
                <div className="mt-3 space-y-3 text-[14px] leading-7 text-ink/90">
                  <p>
                    هذه ليست مقابلة ولا اختباراً، مجرد مجموعة أسئلة من باب
                    الفضول والرغبة في معرفة أشياء أكثر عنكِ.
                  </p>
                  <p>
                    بعضها بسيط، وبعضها يحتاج إلى قليل من التفكير.
                  </p>
                  <p>
                    خذي وقتك، وجاوبي بالطريقة التي تحبينها. ولا توجد إجابة
                    صحيحة أو خاطئة.
                  </p>
                </div>
                <FloralDivider className="mt-6 opacity-70" />
              </div>
            </Entrance>

            <Entrance delay={0.4}>
              <div className="mt-7">
                <StartLink />
              </div>
            </Entrance>

            <Entrance delay={0.5}>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <HeartDoodle size={12} className="text-petal" />
                  إجاباتك محفوظة تلقائياً
                </span>
                <span className="hidden h-3 w-px bg-line sm:block" />
                <span>تقدري ترجعي في أي وقت</span>
                <span className="hidden h-3 w-px bg-line sm:block" />
                <span>~ ٥–١٠ دقائق</span>
              </div>
            </Entrance>
          </div>

          <HeroArt />
        </section>

        <section
          id="the-journey"
          className="relative border-y border-line/70 bg-blush/15"
        >
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[10px] tracking-[0.3em] text-muted">
                BEFORE WE BEGIN
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-ink sm:text-3xl">
                كيف تمشي هذه الرحلة؟
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted">
                ببساطة... كما تحبين. لا مؤقت، ولا ترتيب إجباري، ولا إجابات
                «مثالية».
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {littleNotes.map((note, index) => (
                <div
                  key={note.title}
                  className="group relative rounded-3xl border border-line/90 bg-card/55 p-6 transition-all duration-500 hover:-translate-y-1 hover:bg-card hover:shadow-soft"
                >
                  <span className="absolute left-5 top-5 font-display text-[11px] text-line">
                    0{index + 1}
                  </span>
                  <span className="grid size-11 place-items-center rounded-full border border-line bg-card text-rosewood">
                    <note.icon className="size-4" strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-4 text-[15px] font-semibold text-ink">
                    {note.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-6 text-muted">
                    {note.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <Sprig className="h-20 w-12 opacity-40" />
            </div>
          </div>
        </section>

        <section
          id="privacy"
          className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8"
        >
          <div className="flex items-start gap-3 rounded-2xl border border-line/80 bg-card/55 px-4 py-3.5 text-[11.5px] leading-6 text-muted">
            <LockKeyhole
              className="mt-0.5 size-3.5 shrink-0 text-rosewood/70"
              strokeWidth={1.6}
            />
            <p>
              إجاباتك تُحفظ في مساحة خاصة، ويقرأها صاحب الموقع وحده. لا تظهر
              في أي صفحة عامة، وكل الأسئلة قابلة للتخطي.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-3xl px-5 pb-20 text-center sm:px-8">
          <FloralDivider className="mb-8" />
          <p
            dir="ltr"
            className="font-display text-lg italic text-rosewood"
          >
            &ldquo;The little things are, quietly, the whole story.&rdquo;
          </p>
          <Link
            href="/begin"
            className="group mt-7 inline-flex items-center gap-2 text-sm text-ink underline decoration-line decoration-1 underline-offset-8 transition-colors hover:text-rosewood hover:decoration-rosewood/40"
          >
            يلا نبدأ ♡
            <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
          </Link>
        </section>
      </main>

      <footer className="relative z-10 border-t border-line/80 bg-card/30">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-center sm:flex-row sm:px-8 sm:text-right">
          <div>
            <p className="font-display text-sm text-ink">A Little About You ♡</p>
            <p className="mt-1 text-[10px] tracking-[0.18em] text-muted">
              MADE WITH CURIOSITY & CARE
            </p>
          </div>
          <div className="flex items-center gap-5 text-[11px] text-muted">
            <span>© {new Date().getFullYear()}</span>
            <span className="h-3 w-px bg-line" />
            <Link
              href="/admin/login"
              className="transition-colors hover:text-rosewood"
            >
              المالك
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
