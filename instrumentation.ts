/**
 * Runs once when the Next.js server starts.
 *
 * Logs which Supabase configuration values are present (booleans only —
 * never the values themselves) so a misconfigured deployment fails loudly
 * in the server console instead of silently serving 503s to users.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const checks: Array<[string, boolean]> = [
    ["NEXT_PUBLIC_SUPABASE_URL", Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim())],
    ["NEXT_PUBLIC_SUPABASE_ANON_KEY", Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim())],
    ["SUPABASE_SERVICE_ROLE_KEY", Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim())],
    ["ADMIN_EMAILS", Boolean(process.env.ADMIN_EMAILS?.trim())],
  ];

  const missing = checks.filter(([, present]) => !present).map(([name]) => name);

  if (missing.length > 0) {
    console.error(
      `[config] ⚠ Supabase is NOT fully configured. Missing: ${missing.join(", ")}. ` +
        `Participant APIs will return 503 until these are set in .env.local (local) ` +
        `or the Vercel project settings (production).`
    );
  } else {
    console.log("[config] ✓ Supabase configuration complete (all keys present).");
  }
}
