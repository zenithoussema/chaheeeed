import type { Metadata } from "next";
import Link from "next/link";
import {
  Download,
  FileJson,
  Filter,
  Users,
} from "lucide-react";
import { FilterBar } from "@/components/admin/FilterBar";
import { ParticipantCard } from "@/components/admin/ParticipantCard";
import { SetupNotice } from "@/components/admin/SetupNotice";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  fetchParticipantRows,
  parseFilters,
} from "@/lib/admin/data";

export const metadata: Metadata = {
  title: "المشاركات",
  robots: { index: false, follow: false },
};

export default async function ParticipantsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!isSupabaseConfigured()) {
    return <SetupNotice />;
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return <SetupNotice />;

  const rawParams = await searchParams;
  const filters = parseFilters(rawParams);
  const { rows, error } = await fetchParticipantRows(admin, filters);

  const exportParams = new URLSearchParams();
  if (filters.q) exportParams.set("q", filters.q);
  if (filters.status && filters.status !== "all") {
    exportParams.set("status", filters.status);
  }
  if (filters.category) {
    exportParams.set("category", String(filters.category));
  }
  const exportSuffix = exportParams.toString()
    ? `&${exportParams.toString()}`
    : "";

  const activeCategory = filters.category
    ? `نشاط في قسم ${filters.category}`
    : null;
  const activeStatus =
    filters.status === "completed"
      ? "مكتملة"
      : filters.status === "in_progress"
        ? "غير مكتملة"
        : null;

  return (
    <div>
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card/60 px-3 py-1.5 text-[10px] text-muted">
            <Users className="size-3" />
            {rows.length} مشاركة
            {activeStatus ? ` · ${activeStatus}` : ""}
            {activeCategory ? ` · ${activeCategory}` : ""}
          </p>
          <h1 className="mt-3 text-2xl font-semibold text-ink sm:text-3xl">
            المشاركات
          </h1>
          <p className="mt-2 text-[12.5px] leading-6 text-muted">
            كل مشاركة، إجاباتها، وحالتها. اضغطي على أي اسم لقراءة التفاصيل.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/admin/export?format=csv${exportSuffix}`}
            className={buttonClasses({
              variant: "outline",
              size: "sm",
              className: "bg-card/60 text-[11px]",
            })}
          >
            <Download className="size-3.5" />
            تصدير CSV
          </a>
          <a
            href={`/api/admin/export?format=json${exportSuffix}`}
            className={buttonClasses({
              variant: "outline",
              size: "sm",
              className: "bg-card/60 text-[11px]",
            })}
          >
            <FileJson className="size-3.5" />
            تصدير JSON
          </a>
        </div>
      </header>

      <div className="mt-6">
        <FilterBar filters={filters} />
      </div>

      {error ? (
        <div className="mt-5 rounded-2xl border border-[#D8B4B4] bg-[#FBEDED] p-5 text-[12px] leading-6 text-[#8F4D4D]">
          تعذر تحميل المشاركات: {error}
        </div>
      ) : null}

      {!error && rows.length === 0 ? (
        <EmptyState
          className="mt-5"
          title={
            filters.q || activeStatus || filters.category
              ? "لا توجد نتائج بهذه الفلاتر"
              : "لا توجد مشاركات بعد"
          }
          description={
            filters.q || activeStatus || filters.category
              ? "جرّبي تعديل البحث أو مسح الفلاتر."
              : "عندما تبدأ أول مشاركة، ستجدينها هنا مع كل إجاباتها."
          }
          action={
            filters.q || activeStatus || filters.category ? (
              <Link
                href="/admin/participants"
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                <Filter className="size-3.5" />
                مسح الفلاتر
              </Link>
            ) : undefined
          }
        />
      ) : null}

      {rows.length > 0 ? (
        <div className="mt-5 space-y-2.5">
          {rows.map((row) => (
            <ParticipantCard key={row.session_id} row={row} />
          ))}
        </div>
      ) : null}

      <p className="mt-6 text-center text-[10px] text-muted/60">
        التصدير يحترم الفلاتر الحالية، ويشمل كل الأسئلة بما فيها المتخطاة.
      </p>
    </div>
  );
}
