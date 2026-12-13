import type { SupabaseClient } from "@supabase/supabase-js";
import { categories, questionsByCategory } from "@/lib/questions/data";
import type { ParticipantOverviewRow } from "@/types";

export type ParticipantStatus = "all" | "completed" | "in_progress";
export type ParticipantSort = "newest" | "oldest" | "active";

export interface ParticipantFilters {
  q?: string;
  status?: ParticipantStatus;
  sort?: ParticipantSort;
  category?: number | null;
}

export interface ParticipantDetail {
  overview: ParticipantOverviewRow;
  answers: Array<{
    question_id: string;
    answer_text: string | null;
    answer_json: unknown;
    is_skipped: boolean;
    updated_at: string;
    created_at: string;
  }>;
}

export async function fetchParticipantRows(
  admin: SupabaseClient,
  filters: ParticipantFilters
): Promise<{ rows: ParticipantOverviewRow[]; error: string | null }> {
  const { data, error } = await admin
    .from("participant_overview")
    .select("*");

  if (error) {
    console.error("[admin] overview query failed:", error.message);
    return { rows: [], error: error.message };
  }

  let rows = (data ?? []) as ParticipantOverviewRow[];

  if (filters.status && filters.status !== "all") {
    rows = rows.filter((row) => row.completion_status === filters.status);
  }

  if (filters.q?.trim()) {
    const needle = filters.q.trim().toLowerCase();
    rows = rows.filter((row) =>
      row.nickname.toLowerCase().includes(needle)
    );
  }

  if (filters.category) {
    const questions = questionsByCategory.get(filters.category) ?? [];
    const questionIds = questions.map((question) => question.id);
    if (questionIds.length > 0) {
      const { data: answerRows, error: answerError } = await admin
        .from("answers")
        .select("session_id")
        .in("question_id", questionIds);

      if (answerError) {
        console.error("[admin] category filter failed:", answerError.message);
        return { rows: [], error: answerError.message };
      }

      const allowed = new Set(
        (answerRows ?? []).map((answer) => answer.session_id)
      );
      rows = rows.filter((row) => allowed.has(row.session_id));
    }
  }

  const sort = filters.sort ?? "newest";
  rows.sort((a, b) => {
    if (sort === "active") {
      return (
        new Date(b.last_activity_at).getTime() -
        new Date(a.last_activity_at).getTime()
      );
    }
    const diff =
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    return sort === "oldest" ? -diff : diff;
  });

  return { rows, error: null };
}

export async function fetchParticipantDetail(
  admin: SupabaseClient,
  sessionId: string
): Promise<{ detail: ParticipantDetail | null; error: string | null }> {
  const { data: overview, error: overviewError } = await admin
    .from("participant_overview")
    .select("*")
    .eq("session_id", sessionId)
    .maybeSingle();

  if (overviewError) {
    console.error("[admin] participant query failed:", overviewError.message);
    return { detail: null, error: overviewError.message };
  }

  if (!overview) return { detail: null, error: null };

  const { data: answers, error: answersError } = await admin
    .from("answers")
    .select(
      "question_id, answer_text, answer_json, is_skipped, updated_at, created_at"
    )
    .eq("session_id", sessionId)
    .order("question_id", { ascending: true });

  if (answersError) {
    console.error("[admin] answers query failed:", answersError.message);
    return { detail: null, error: answersError.message };
  }

  return {
    detail: {
      overview: overview as ParticipantOverviewRow,
      answers: (answers ?? []) as ParticipantDetail["answers"],
    },
    error: null,
  };
}

export interface AdminStats {
  totalParticipants: number;
  completed: number;
  incomplete: number;
  totalAnswers: number;
  skipped: number;
  completionRate: number;
}

export function computeStats(rows: ParticipantOverviewRow[]): AdminStats {
  const totalParticipants = rows.length;
  const completed = rows.filter(
    (row) => row.completion_status === "completed"
  ).length;
  const incomplete = totalParticipants - completed;
  const totalAnswers = rows.reduce(
    (sum, row) => sum + Number(row.answered_count ?? 0),
    0
  );
  const skipped = rows.reduce(
    (sum, row) => sum + Number(row.skipped_count ?? 0),
    0
  );
  const completionRate =
    totalParticipants === 0
      ? 0
      : Math.round((completed / totalParticipants) * 100);

  return {
    totalParticipants,
    completed,
    incomplete,
    totalAnswers,
    skipped,
    completionRate,
  };
}

export function parseFilters(
  params: Record<string, string | string[] | undefined>
): ParticipantFilters {
  const status =
    params.status === "completed" || params.status === "in_progress"
      ? params.status
      : "all";
  const sort =
    params.sort === "oldest" || params.sort === "active"
      ? params.sort
      : "newest";
  const categoryValue = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const categoryNumber = categoryValue ? Number(categoryValue) : NaN;
  const category =
    Number.isInteger(categoryNumber) &&
    categoryNumber >= 1 &&
    categoryNumber <= categories.length
      ? categoryNumber
      : null;

  return {
    q: typeof params.q === "string" ? params.q : "",
    status,
    sort,
    category,
  };
}
