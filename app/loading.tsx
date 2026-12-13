import { HeartDoodle, Sprig } from "@/components/decor/Botanical";

export default function Loading() {
  return (
    <div className="grid min-h-[100svh] place-items-center px-6">
      <div className="flex flex-col items-center text-center">
        <div className="relative grid size-20 place-items-center rounded-full border border-line bg-card/70 shadow-soft">
          <span className="absolute inset-0 animate-ping rounded-full border border-petal/30" />
          <Sprig className="h-12 w-8 opacity-70" />
        </div>
        <p className="mt-6 font-display text-lg italic text-rosewood">
          a quiet moment...
        </p>
        <p className="mt-2 text-[12px] text-muted">نفتح الصفحة بهدوء ♡</p>
        <HeartDoodle size={14} className="mt-4 text-petal/70" />
      </div>
    </div>
  );
}
