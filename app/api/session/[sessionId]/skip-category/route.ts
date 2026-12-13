import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { questionsByCategory } from "@/lib/questions/data";
import { sessionIdSchema } from "@/lib/validation/schemas";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  categoryId: z.number().int().min(1).max(10),
});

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
    `skip-category:${sessionId}:${ip}`,
    30,
    60 * 60 * 1000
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

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_error", message: "قسم غير معروف." },
      { status: 400 }
    );
  }

  const categoryQuestions = questionsByCategory.get(parsed.data.categoryId) ?? [];
  if (categoryQuestions.length === 0) {
    return NextResponse.json(
      { error: "unknown_category", message: "قسم غير معروف." },
      { status: 404 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "not_configured", message: "خدمة الحفظ غير مهيأة." },
      { status: 503 }
    );
  }

  const { data: session } = await admin
    .from("profiles")
    .select("session_id")
    .eq("session_id", sessionId)
    .maybeSingle();

  if (!session) {
    return NextResponse.json(
      { error: "not_found", message: "الجلسة غير موجودة." },
      { status: 404 }
    );
  }

  const now = new Date().toISOString();
  const rows = categoryQuestions.map((question) => ({
    session_id: sessionId,
    question_id: question.id,
    answer_text: null,
    answer_json: null,
    is_skipped: true,
    updated_at: now,
  }));

  const { error } = await admin
    .from("answers")
    .upsert(rows, { onConflict: "session_id,question_id" });

  if (error) {
    console.error("[skip-category] upsert failed", error.message);
    return NextResponse.json(
      { error: "database_error", message: "تعذر تخطي القسم." },
      { status: 500 }
    );
  }

  await admin
    .from("submissions")
    .update({ last_activity_at: now })
    .eq("session_id", sessionId);

  return NextResponse.json({
    skipped: categoryQuestions.map((question) => question.id),
  });
}
