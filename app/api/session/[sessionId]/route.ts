import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { sessionIdSchema } from "@/lib/validation/schemas";
import { mapAnswer, mapProfile, mapSubmission } from "@/lib/db/mappers";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ sessionId: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "not_configured", message: "خدمة الحفظ غير مهيأة." },
      { status: 503 }
    );
  }

  const { sessionId } = await context.params;
  const parsedId = sessionIdSchema.safeParse(sessionId);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "invalid_session", message: "جلسة غير صحيحة." },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const limited = rateLimit(`get-session:${ip}`, 120, 60 * 1000);
  if (!limited.allowed) {
    return NextResponse.json(
      { error: "rate_limited", message: "محاولات كثيرة، جربي بعد قليل." },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfter) },
      }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "not_configured", message: "خدمة الحفظ غير مهيأة." },
      { status: 503 }
    );
  }

  const [profileResult, submissionResult, answersResult] = await Promise.all([
    admin
      .from("profiles")
      .select("*")
      .eq("session_id", parsedId.data)
      .maybeSingle(),
    admin
      .from("submissions")
      .select("*")
      .eq("session_id", parsedId.data)
      .maybeSingle(),
    admin
      .from("answers")
      .select(
        "question_id, answer_text, answer_json, is_skipped, updated_at"
      )
      .eq("session_id", parsedId.data),
  ]);

  if (profileResult.error || submissionResult.error || answersResult.error) {
    console.error("[session] fetch failed", {
      profile: profileResult.error?.message,
      submission: submissionResult.error?.message,
      answers: answersResult.error?.message,
    });
    return NextResponse.json(
      { error: "database_error", message: "تعذر تحميل الجلسة." },
      { status: 500 }
    );
  }

  if (!profileResult.data || !submissionResult.data) {
    return NextResponse.json(
      { error: "not_found", message: "الجلسة غير موجودة." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    profile: mapProfile(profileResult.data),
    submission: mapSubmission(submissionResult.data),
    answers: (answersResult.data ?? []).map(mapAnswer),
  });
}
