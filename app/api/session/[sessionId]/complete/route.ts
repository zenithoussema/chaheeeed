import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { sessionIdSchema } from "@/lib/validation/schemas";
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
  const limited = rateLimit(`complete:${sessionId}:${ip}`, 20, 60 * 60 * 1000);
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

  const now = new Date().toISOString();
  const { data, error } = await admin
    .from("submissions")
    .update({
      completion_status: "completed",
      completed_at: now,
      last_activity_at: now,
    })
    .eq("session_id", sessionId)
    .select()
    .maybeSingle();

  if (error) {
    console.error("[complete] update failed", error.message);
    return NextResponse.json(
      { error: "database_error", message: "تعذر إكمال الجلسة." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "not_found", message: "الجلسة غير موجودة." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    submission: {
      id: data.id,
      sessionId: data.session_id,
      completionStatus: data.completion_status,
      completedAt: data.completed_at,
      lastActivityAt: data.last_activity_at,
      createdAt: data.created_at,
    },
  });
}
