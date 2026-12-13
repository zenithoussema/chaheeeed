"use server";

import { redirect } from "next/navigation";
import { isEnvAdminEmail, isSupabaseAuthConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/schemas";

export interface LoginState {
  error?: string;
}

export async function loginAction(
  _previous: LoginState,
  formData: FormData
): Promise<LoginState> {
  if (!isSupabaseAuthConfigured()) {
    return {
      error:
        "لم تُربط Supabase بعد. أضيفي بيانات المشروع في .env.local أولاً.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.flatten().fieldErrors.email?.[0] ??
        parsed.error.flatten().fieldErrors.password?.[0] ??
        "تحققي من البيانات المدخلة.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "تعذر الاتصال بخدمة المصادقة." };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." };
  }

  let allowed = isEnvAdminEmail(data.user.email);

  if (!allowed) {
    const { data: adminRow, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (adminError) {
      await supabase.auth.signOut();
      return {
        error:
          "تعذر التحقق من صلاحية الحساب. تأكدي من تشغيل migrations قاعدة البيانات.",
      };
    }
    allowed = Boolean(adminRow);
  }

  if (!allowed) {
    await supabase.auth.signOut();
    return {
      error:
        "هذا الحساب لا يملك صلاحية الدخول. لا يوجد تسجيل عام لهذه المساحة.",
    };
  }

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  redirect("/admin/login");
}
