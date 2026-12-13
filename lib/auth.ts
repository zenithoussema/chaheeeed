import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import {
  isEnvAdminEmail,
  isSupabaseAuthConfigured,
} from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function isUserAdmin(user: User): Promise<boolean> {
  if (!user.email) return false;
  if (isEnvAdminEmail(user.email)) return true;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return false;

  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) return false;
  return Boolean(data);
}

export async function getAdminUser(): Promise<User | null> {
  if (!isSupabaseAuthConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;
  const admin = await isUserAdmin(user);
  return admin ? user : null;
}

export async function requireAdmin(): Promise<User> {
  const user = await getAdminUser();
  if (!user) {
    redirect("/admin/login");
  }
  return user;
}
