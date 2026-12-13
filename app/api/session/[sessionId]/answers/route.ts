import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { questionsById } from "@/lib/questions/data";
import {
  answerPayloadSchema,
  sessionIdSchema,
  toAnswerText,
  validateAnswerForQuestion,
} from "@/lib/validation/schemas";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ sessionId: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "not_configured", message: "خدمة الحفظ غير مهيأة." },
      { status: 503 }
    );
  }

  const { sessionId } = await context.params;
  if (!sessionIdSchema.safeParse(sessionId).success) {
    return NextResponse.json(
      { error: "invalid_session", message: "جلسة غير صحيحة." },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const limited = rateLimit(
    `save-answer:${sessionId}:${ip}`,
    300,
    5 * 60 * 1000
  );
  if (!limited.allowed) {
    return NextResponse.json(
      { error: "rate_limited", message: "محاولات كثيرة، جربي بعد قليل." },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfter) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_json", message: "طلب غير صالح." },
      { status: 400 }
    );
  }

  const parsed = answerPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        message: "إجابة غير صالحة.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const question = questionsById.get(parsed.data.questionId);
  if (!question) {
    return NextResponse.json(
      { error: "unknown_question", message: "سؤال غير معروف." },
      { status: 404 }
    );
  }

  const validation = validateAnswerForQuestion(
    question,
    parsed.data.skipped ? null : parsed.data.value
  );
  if (!validation.ok) {
    return NextResponse.json(
      { error: "validation_error", message: validation.message },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "not_configured", message: "خدمة الحفظ غير مهيأة." },
      { status: 503 }
    );
  }

  const { data: session, error: sessionError } = await admin
    .from("profiles")
    .select("session_id")
    .eq("session_id", sessionId)
    .maybeSingle();

  if (sessionError) {
    console.error("[answers] session lookup failed", sessionError.message);
    return NextResponse.json(
      { error: "database_error", message: "تعذر التحقق من الجلسة." },
      { status: 500 }
    );
  }
  if (!session) {
    return NextResponse.json(
      { error: "not_found", message: "الجلسة غير موجودة." },
      { status: 404 }
    );
  }

  const now = new Date().toISOString();
  const skip = parsed.data.skipped;
  const value = validation.value;
  const hasAnswer =
    value !== null &&
    (Array.isArray(value) ? value.length > 0 : value.trim().length > 0);

  // Clearing a text field means "unanswered", not an empty saved answer.
  if (!skip && !hasAnswer) {
    const { error: deleteError } = await admin
      .from("answers")
      .delete()
      .eq("session_id", sessionId)
      .eq("question_id", question.id);

    if (deleteError) {
      console.error("[answers] delete failed", deleteError.message);
      return NextResponse.json(
        { error: "database_error", message: "تعذر حفظ الإجابة." },
        { status: 500 }
      );
    }

    await admin
      .from("submissions")
      .update({ last_activity_at: now })
      .eq("session_id", sessionId);

    return NextResponse.json({ answer: null });
  }

  const answerText = skip ? null : toAnswerText(question, value);
  const answerJson = skip ? null : { value };

  const { data: saved, error: upsertError } = await admin
    .from("answers")
    .upsert(
      {
        session_id: sessionId,
        question_id: question.id,
        answer_text: answerText,
        answer_json: answerJson,
        is_skipped: skip,
        updated_at: now,
      },
      { onConflict: "session_id,question_id" }
    )
    .select(
      "question_id, answer_text, answer_json, is_skipped, updated_at"
    )
    .single();

  if (upsertError || !saved) {
    console.error("[answers] upsert failed", upsertError?.message);
    return NextResponse.json(
      { error: "database_error", message: "تعذر حفظ الإجابة." },
      { status: 500 }
    );
  }

  const { error: activityError } = await admin
    .from("submissions")
    .update({ last_activity_at: now })
    .eq("session_id", sessionId);

  if (activityError) {
    console.error("[answers] activity update failed", activityError.message);
  }

  return NextResponse.json({
    answer: {
      questionId: saved.question_id,
      value: skip ? null : value,
      skipped: Boolean(saved.is_skipped),
      updatedAt: saved.updated_at,
    },
  });
}
