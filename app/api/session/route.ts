import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { registrationSchema } from "@/lib/validation/schemas";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error: "not_configured",
        message:
          "الحفظ غير متاح حالياً. حاولي بعد قليل.",
      },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  const limited = rateLimit(`create-session:${ip}`, 12, 60 * 60 * 1000);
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

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        message: "تحققي من البيانات المدخلة.",
        issues: parsed.error.flatten().fieldErrors,
      },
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

  const sessionId = crypto.randomUUID();
  const values = parsed.data;
  const now = new Date().toISOString();

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .insert({
      session_id: sessionId,
      nickname: values.nickname,
      age_range: values.ageRange,
      mood: values.mood,
      social_personality: values.socialPersonality,
      preferred_depth: values.preferredDepth,
    })
    .select()
    .single();

  if (profileError || !profile) {
    console.error("[session] profile insert failed:", profileError?.message);
    return NextResponse.json(
      { error: "database_error", message: "تعذر إنشاء الجلسة. حاولي مرة أخرى." },
      { status: 500 }
    );
  }

  const { data: submission, error: submissionError } = await admin
    .from("submissions")
    .insert({
      session_id: sessionId,
      completion_status: "in_progress",
      last_activity_at: now,
    })
    .select()
    .single();

  if (submissionError || !submission) {
    console.error(
      "[session] submission insert failed:",
      submissionError?.message
    );
    await admin.from("profiles").delete().eq("session_id", sessionId);
    return NextResponse.json(
      { error: "database_error", message: "تعذر بدء الجلسة. حاولي مرة أخرى." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      sessionId,
      profile: {
        id: profile.id,
        sessionId: profile.session_id,
        nickname: profile.nickname,
        ageRange: profile.age_range,
        mood: profile.mood,
        socialPersonality: profile.social_personality,
        preferredDepth: profile.preferred_depth,
        createdAt: profile.created_at,
        updatedAt: profile.updated_at,
      },
      submission: {
        id: submission.id,
        sessionId: submission.session_id,
        completionStatus: submission.completion_status,
        completedAt: submission.completed_at,
        lastActivityAt: submission.last_activity_at,
        createdAt: submission.created_at,
      },
    },
    { status: 201 }
  );
}
