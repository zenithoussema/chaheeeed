import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getAdminUser } from "@/lib/auth";
import {
  fetchParticipantDetail,
  fetchParticipantRows,
  parseFilters,
  type ParticipantDetail,
} from "@/lib/admin/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { extractAnswerValue } from "@/lib/db/mappers";
import {
  categoriesById,
  questions,
  TOTAL_QUESTIONS,
} from "@/lib/questions/data";
import type { AnswerValue, ParticipantOverviewRow } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ExportParticipant {
  overview: ParticipantOverviewRow;
  answers: ParticipantDetail["answers"];
}

function valueToText(value: AnswerValue): string {
  if (value === null) return "";
  if (Array.isArray(value)) return value.join(" • ");
  return value;
}

function csvCell(value: string | number | null | undefined): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

async function loadAnswersForSessions(
  admin: SupabaseClient,
  sessionIds: string[]
): Promise<Map<string, ParticipantDetail["answers"]>> {
  const map = new Map<string, ParticipantDetail["answers"]>();
  const chunkSize = 80;

  for (let i = 0; i < sessionIds.length; i += chunkSize) {
    const chunk = sessionIds.slice(i, i + chunkSize);
    const { data, error } = await admin
      .from("answers")
      .select(
        "session_id, question_id, answer_text, answer_json, is_skipped, updated_at, created_at"
      )
      .in("session_id", chunk);

    if (error) throw new Error(error.message);

    for (const row of data ?? []) {
      const own = map.get(row.session_id) ?? [];
      own.push({
        question_id: row.question_id,
        answer_text: row.answer_text,
        answer_json: row.answer_json,
        is_skipped: row.is_skipped,
        updated_at: row.updated_at,
        created_at: row.created_at,
      });
      map.set(row.session_id, own);
    }
  }

  return map;
}

export async function GET(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "not_configured", message: "Supabase غير مربوط." },
      { status: 503 }
    );
  }

  const user = await getAdminUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "هذه المساحة للمالك فقط." },
      { status: 401 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "not_configured", message: "خدمة قاعدة البيانات غير متاحة." },
      { status: 503 }
    );
  }

  const url = new URL(request.url);
  const format = url.searchParams.get("format") === "json" ? "json" : "csv";
  const sessionId = url.searchParams.get("sessionId");
  const filters = parseFilters({
    q: url.searchParams.get("q") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
    sort: url.searchParams.get("sort") ?? undefined,
    category: url.searchParams.get("category") ?? undefined,
  });

  try {
    let participants: ExportParticipant[] = [];

    if (sessionId) {
      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          sessionId
        )
      ) {
        return NextResponse.json(
          { error: "invalid_session", message: "جلسة غير صحيحة." },
          { status: 400 }
        );
      }
      const { detail } = await fetchParticipantDetail(admin, sessionId);
      if (!detail) {
        return NextResponse.json(
          { error: "not_found", message: "المشاركة غير موجودة." },
          { status: 404 }
        );
      }
      participants = [{ overview: detail.overview, answers: detail.answers }];
    } else {
      const { rows, error } = await fetchParticipantRows(admin, filters);
      if (error) throw new Error(error);
      const bySession = await loadAnswersForSessions(
        admin,
        rows.map((row) => row.session_id)
      );
      participants = rows.map((overview) => ({
        overview,
        answers: bySession.get(overview.session_id) ?? [],
      }));
    }

    const date = new Date().toISOString().slice(0, 10);

    if (format === "json") {
      const payload = {
        exportedAt: new Date().toISOString(),
        totalQuestions: TOTAL_QUESTIONS,
        filters: sessionId ? { sessionId } : filters,
        participants: participants.map(({ overview, answers }) => {
          const answerMap = new Map(
            answers.map((answer) => [answer.question_id, answer])
          );
          return {
            sessionId: overview.session_id,
            nickname: overview.nickname,
            registration: {
              ageRange: overview.age_range,
              mood: overview.mood,
              socialPersonality: overview.social_personality,
              preferredDepth: overview.preferred_depth,
            },
            status: overview.completion_status,
            createdAt: overview.created_at,
            lastActivityAt: overview.last_activity_at,
            completedAt: overview.completed_at,
            progress: {
              answered: Number(overview.answered_count),
              skipped: Number(overview.skipped_count),
              unanswered: Math.max(
                TOTAL_QUESTIONS -
                  Number(overview.answered_count) -
                  Number(overview.skipped_count),
                0
              ),
              total: TOTAL_QUESTIONS,
            },
            answers: questions.map((question) => {
              const answer = answerMap.get(question.id);
              const value = answer
                ? extractAnswerValue({
                    question_id: answer.question_id,
                    answer_text: answer.answer_text,
                    answer_json: answer.answer_json,
                    is_skipped: answer.is_skipped,
                    updated_at: answer.updated_at,
                  })
                : null;
              const category = categoriesById.get(question.categoryId);
              return {
                number: question.number,
                id: question.id,
                category: category?.title ?? "",
                question: question.text,
                type: question.type,
                status: !answer
                  ? "unanswered"
                  : answer.is_skipped
                    ? "skipped"
                    : "answered",
                value,
                answeredAt: answer?.updated_at ?? null,
              };
            }),
          };
        }),
      };

      return new Response(JSON.stringify(payload, null, 2), {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="a-little-about-you-${date}.json"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const header = [
      "session_id",
      "nickname",
      "age_range",
      "mood",
      "social_personality",
      "preferred_depth",
      "completion_status",
      "created_at",
      "last_activity_at",
      "completed_at",
      "question_number",
      "category",
      "question",
      "answer",
      "answer_status",
      "answered_at",
    ];

    const lines: string[] = [header.join(",")];

    for (const { overview, answers } of participants) {
      const answerMap = new Map(
        answers.map((answer) => [answer.question_id, answer])
      );
      for (const question of questions) {
        const answer = answerMap.get(question.id);
        const value = answer
          ? extractAnswerValue({
              question_id: answer.question_id,
              answer_text: answer.answer_text,
              answer_json: answer.answer_json,
              is_skipped: answer.is_skipped,
              updated_at: answer.updated_at,
            })
          : null;
        const category = categoriesById.get(question.categoryId);

        lines.push(
          [
            csvCell(overview.session_id),
            csvCell(overview.nickname),
            csvCell(overview.age_range),
            csvCell(overview.mood),
            csvCell(overview.social_personality),
            csvCell(overview.preferred_depth),
            csvCell(overview.completion_status),
            csvCell(overview.created_at),
            csvCell(overview.last_activity_at),
            csvCell(overview.completed_at),
            csvCell(question.number),
            csvCell(category?.title),
            csvCell(question.text),
            csvCell(valueToText(value)),
            csvCell(
              !answer
                ? "unanswered"
                : answer.is_skipped
                  ? "skipped"
                  : "answered"
            ),
            csvCell(answer?.updated_at),
          ].join(",")
        );
      }
    }

    const csv = `\uFEFF${lines.join("\r\n")}`;

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="a-little-about-you-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[admin/export] failed", error);
    return NextResponse.json(
      {
        error: "export_failed",
        message: "تعذر إنشاء ملف التصدير.",
      },
      { status: 500 }
    );
  }
}
