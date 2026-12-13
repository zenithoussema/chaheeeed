/**
 * Apply the SQL migrations in supabase/migrations to a Postgres database.
 *
 * Usage:
 *   1. Add DATABASE_URL to .env.local (the Postgres connection string from
 *      Supabase → Project Settings → Database), or export it in the shell.
 *   2. npm run db:apply
 *
 * The script is idempotent: schema migration uses IF NOT EXISTS, and the
 * question seed upserts by id. It also verifies the final state.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { Client } from "pg";
import { TOTAL_QUESTIONS } from "../lib/questions/data";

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

function fail(message: string): never {
  console.error(`\n✗ ${message}\n`);
  process.exit(1);
}

async function main() {
  loadLocalEnv();

  const connectionString =
    process.env.DATABASE_URL?.trim() ||
    process.env.SUPABASE_DB_URL?.trim() ||
    "";

  if (!connectionString) {
    fail(
      "DATABASE_URL is missing. Add the Postgres connection string from Supabase → Project Settings → Database to .env.local."
    );
  }

  if (connectionString.includes("[YOUR-DATABASE-PASSWORD]")) {
    fail(
      "DATABASE_URL still contains the placeholder [YOUR-DATABASE-PASSWORD]. Replace it with the real database password."
    );
  }

  const migrationsDir = resolve(process.cwd(), "supabase", "migrations");
  if (!existsSync(migrationsDir)) {
    fail(`Migrations folder not found: ${migrationsDir}`);
  }

  const files = readdirSync(migrationsDir)
    .filter((name) => name.endsWith(".sql"))
    .sort();

  if (files.length === 0) {
    fail("No .sql migration files found.");
  }

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  console.log("→ Connecting to the database...");
  await client.connect();
  console.log("✓ Connected.\n");

  try {
    for (const file of files) {
      const sql = readFileSync(join(migrationsDir, file), "utf8");
      process.stdout.write(`→ Applying ${file} ... `);
      await client.query(sql);
      console.log("done");
    }

    console.log("\n→ Verifying...");

    const questions = await client.query<{ count: number }>(
      "select count(*)::int as count from public.questions"
    );
    const questionCount = questions.rows[0]?.count ?? 0;

    const tables = await client.query<{
      relname: string;
      relrowsecurity: boolean;
    }>(
      `select c.relname, c.relrowsecurity
         from pg_class c
         join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public'
          and c.relname in ('profiles','questions','answers','submissions','admin_users')
        order by c.relname`
    );

    const policies = await client.query<{ count: number }>(
      `select count(*)::int as count
         from pg_policies
        where schemaname = 'public'
          and tablename in ('profiles','questions','answers','submissions','admin_users')`
    );

    console.log("");
    for (const row of tables.rows) {
      console.log(
        `  ${row.relrowsecurity ? "✓" : "✗"} ${row.relname.padEnd(14)} RLS ${
          row.relrowsecurity ? "enabled" : "DISABLED"
        }`
      );
    }
    console.log(
      `  ${
        questionCount === TOTAL_QUESTIONS ? "✓" : "✗"
      } questions      ${questionCount} / ${TOTAL_QUESTIONS}`
    );
    console.log(`  ✓ policies       ${policies.rows[0]?.count ?? 0} RLS policies`);

    if (questionCount !== TOTAL_QUESTIONS) {
      fail(`Expected ${TOTAL_QUESTIONS} questions, found ${questionCount}.`);
    }

    const missingTables = ["profiles", "questions", "answers", "submissions", "admin_users"].filter(
      (name) => !tables.rows.some((row) => row.relname === name)
    );
    if (missingTables.length > 0) {
      fail(`Missing tables: ${missingTables.join(", ")}`);
    }

    if (tables.rows.some((row) => !row.relrowsecurity)) {
      fail("Row Level Security is not enabled on every table.");
    }

    console.log("\n✓ Database is ready.\n");
  } finally {
    await client.end();
  }
}

main().catch((error: unknown) => {
  console.error("\n✗ Migration failed:");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
