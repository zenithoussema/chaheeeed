/**
 * Invite the owner's e-mail to Supabase Auth (no public sign-up needed).
 *
 * Usage:
 *   ADMIN_EMAIL=owner@example.com npm run admin:invite
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and
 * NEXT_PUBLIC_SITE_URL in .env.local (or the shell). The owner receives an
 * invite link, sets a password, and can then sign in at /admin/login.
 * The e-mail must also be present in ADMIN_EMAILS.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadLocalEnv() {
  const file = resolve(process.cwd(), ".env.local");
  if (!existsSync(file)) return;

  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    if (!key || process.env[key] !== undefined) continue;
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

async function main() {
  loadLocalEnv();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const email =
    process.env.ADMIN_EMAIL?.trim() ||
    process.argv.slice(2).find((arg) => arg.includes("@"));

  if (!url || !serviceKey) {
    console.error(
      "\n✗ NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.\n"
    );
    process.exit(1);
  }

  if (!email) {
    console.error(
      "\n✗ Provide the owner e-mail: ADMIN_EMAIL=owner@example.com npm run admin:invite\n"
    );
    process.exit(1);
  }

  const site =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ||
    "http://localhost:3000";

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${site}/admin/login`,
  });

  if (error) {
    if (/already/i.test(error.message)) {
      console.log(`\n• ${email} already exists. Add it to ADMIN_EMAILS.\n`);
      return;
    }
    console.error(`\n✗ Invite failed: ${error.message}\n`);
    process.exit(1);
  }

  console.log(`\n✓ Invite sent to ${email}.`);
  console.log(`  User id: ${data.user?.id ?? "(unknown)"}`);
  console.log(`  Next: set ADMIN_EMAILS=${email} and sign in at /admin/login.\n`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
