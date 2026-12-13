import Link from "next/link";
import { Filter, Search, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { categories } from "@/lib/questions/data";
import type { ParticipantFilters } from "@/lib/admin/data";

export function FilterBar({ filters }: { filters: ParticipantFilters }) {
  const hasFilters =
    Boolean(filters.q) ||
    (filters.status && filters.status !== "all") ||
    filters.category !== null ||
    (filters.sort && filters.sort !== "newest");

  return (
    <form
      method="get"
      className="rounded-2xl border border-line bg-card/55 p-4 sm:p-5"
      aria-label="تصفية المشاركات"
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[180px] flex-1">
          <label htmlFor="q" className="mb-1.5 block text-[10px] text-muted">
            البحث بالاسم
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-muted/60" />
            <input
              id="q"
              name="q"
              defaultValue={filters.q ?? ""}
              placeholder="اكتبي اسماً..."
              className="input-soft h-10 py-0 pr-9 text-[12px]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="status" className="mb-1.5 block text-[10px] text-muted">
            الحالة
          </label>
          <select
            id="status"
            name="status"
            defaultValue={filters.status ?? "all"}
            className="input-soft h-10 py-0 text-[12px]"
          >
            <option value="all">الكل</option>
            <option value="completed">مكتملة</option>
            <option value="in_progress">غير مكتملة</option>
          </select>
        </div>

        <div>
          <label htmlFor="category" className="mb-1.5 block text-[10px] text-muted">
            نشاط في قسم
          </label>
          <select
            id="category"
            name="category"
            defaultValue={filters.category ? String(filters.category) : ""}
            className="input-soft h-10 max-w-[170px] py-0 text-[12px]"
          >
            <option value="">كل الأقسام</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sort" className="mb-1.5 block text-[10px] text-muted">
            الترتيب
          </label>
          <select
            id="sort"
            name="sort"
            defaultValue={filters.sort ?? "newest"}
            className="input-soft h-10 py-0 text-[12px]"
          >
            <option value="newest">الأحدث أولاً</option>
            <option value="oldest">الأقدم أولاً</option>
            <option value="active">آخر نشاط</option>
          </select>
        </div>

        <div className="flex items-center gap-1">
          <Button type="submit" size="sm">
            <Filter className="size-3.5" />
            تطبيق
          </Button>
          {hasFilters ? (
            <Link
              href="/admin/participants"
              className="grid size-9 place-items-center rounded-full text-muted transition-colors hover:bg-blush/30 hover:text-ink"
              aria-label="مسح الفلاتر"
              title="مسح الفلاتر"
            >
              <X className="size-4" />
            </Link>
          ) : null}
        </div>
      </div>
    </form>
  );
}
