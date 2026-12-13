# A Little About You ♡

A private, one-question-at-a-time questionnaire built as a soft vintage journal.
Arabic-first (RTL), mobile-first, with **25 questions across 3 parts**
(~5–10 minutes), autosave, resume, flirty intermissions, and a protected owner
dashboard.

> **Live status:** the application code is complete and builds. The Supabase
> project is reachable, but its schema cannot be created until the database
> password / service-role key are supplied. See **“What is still required”**
> at the end of this file.

---

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS 3, custom journal palette, Cairo + Playfair Display |
| Motion | Framer Motion |
| Forms | React Hook Form + Zod |
| Database / Auth | Supabase (PostgreSQL, RLS, Supabase Auth) |
| Icons | Lucide React |
| Notifications | Sonner |
| Hosting | Vercel (Node runtime for API routes) |

---

## Features

**Participant experience**

- Landing page, flower-gift intro, 5-step registration, questionnaire, final letter.
- One question per screen with progress, previous / next / skip, and full editability.
- Six question types: single choice, multiple choice, short text, long text,
  yes/no, and optional custom answer.
- Autosave with a visible save indicator, local draft fallback, and resume after
  refresh or a later visit.
- Category intros, intermission notes, flower/choice/envelope moments, and
  four flirty popups.
- **Part 1** (10) — light multiple-choice cards with emoji answers.
  **Part 2** (10) — free-text, fully optional, whole part can be skipped.
  **Part 3** (5) — a mixture of both, ending with an open question.
- Graceful “database not configured” state instead of pretending to save.
- Final romantic envelope with the closing letter, signature, and celebration.

**Owner dashboard** (`/admin`, private)

- Overview: participants, completed / in-progress counts, answer totals, recent activity.
- Participants list with search, status filter, category filter, and sorting.
- Full participant view: every answer grouped by category, skipped and unanswered
  markers, registration details, timestamps, completion progress.
- CSV and JSON export, including single-participant export.
- Supabase Auth sign-in only. No public admin registration.
- Service-role reads are server-only, after an admin authorization check.

---

## Project structure

```text
app/
  page.tsx                 landing
  begin/                   flower gift
  register/                registration flow
  questionnaire/           questionnaire engine
  complete/                final letter
  admin/login/             owner sign-in / setup state
  admin/(dashboard)/       protected dashboard, participants, exports
  api/session/...          participant APIs (service role)
  api/admin/export/        protected CSV/JSON export
  not-found.tsx            branded 404
  error.tsx                branded error boundary
components/                UI, questionnaire, admin, botanical decorations
lib/questions/data.ts      all 25 questions + 3 categories (single source of truth)
lib/questions/steps.ts     intro / intermission / question flow
lib/client/session.ts      localStorage session, draft, moments
lib/supabase/              browser, server, middleware, admin clients
lib/admin/data.ts          dashboard queries + filters
supabase/migrations/       schema + 25-question seed
scripts/apply-db.ts        applies and verifies migrations
scripts/generate-seed.ts   regenerates the seed from lib/questions/data.ts
```

---

## 1. Local setup

Requirements: Node 20+ (tested with Node 24), npm, a Supabase project.

```bash
npm install
cp .env.example .env.local
# fill in .env.local (see below)
npm run dev
```

Open <http://localhost:3000>. If port 3000 is busy, Next prints the port it used.

### Environment variables

| Variable | Exposure | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | publishable/anon key (browser auth only) |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | participant writes + admin reads |
| `ADMIN_EMAILS` | server only | comma-separated owner e-mails allowed into `/admin` |
| `NEXT_PUBLIC_SITE_URL` | public | canonical URL for metadata and auth |
| `DATABASE_URL` | **server only** | only used by `npm run db:apply` |

Never prefix the service-role/secret key with `NEXT_PUBLIC_`.

---

## 2. Supabase setup

### 2.1 Create the schema

**Option A — from this machine (recommended)**

1. Supabase → **Project Settings → Database** → copy the connection string
   (direct or session pooler) and replace the password.
2. Add it to `.env.local` as `DATABASE_URL`.
3. Run:

```bash
npm run db:apply
```

The script applies every file in `supabase/migrations/` in order and verifies:

- the five tables exist;
- RLS is enabled on all of them;
- the question count is exactly **25**;
- the RLS policies are present.

**Option B — Supabase SQL editor**

Open each file and run it in order:

1. `supabase/migrations/20260101000000_init.sql`
2. `supabase/migrations/20260101000100_seed_questions.sql`

The seed is idempotent (`on conflict ... do update`), so it is safe to re-run.

**Option C — Supabase CLI**

```bash
npx supabase link --project-ref <project-ref>
npx supabase db push
```

### 2.2 Tables created

| Table | Purpose |
| --- | --- |
| `profiles` | nickname, optional registration answers, `session_id` |
| `questions` | 25 seeded questions, options as JSONB |
| `answers` | one row per session + question (unique), text or JSON, `is_skipped` |
| `submissions` | `in_progress` / `completed`, timestamps, last activity |
| `admin_users` | optional allowlist of Supabase Auth user ids |

Also created: `set_updated_at()` triggers, indexes, `is_admin()`,
`participant_overview` view, and RLS policies.

### 2.3 Security model

- The browser **never writes to the database directly**. Participant calls go to
  Next.js route handlers; those use the service-role key on the server.
- `session_id` is a UUID generated at registration and stored in the browser.
  It behaves as an unguessable bearer token for that participant’s session.
- RLS allows public `select` on `questions` only. Participant tables are readable
  only by authorized admins; there are intentionally no public write policies.
- Admin pages and export APIs verify the Supabase Auth user **and** that the user
  is in `ADMIN_EMAILS` or `admin_users`.
- The service-role key is read from a non-public env var and is never serialized
  into client bundles.
- Participant APIs validate input with Zod, sanitize text, and rate-limit writes.

### 2.4 Create the owner account

1. Supabase → **Authentication → Users → Add user**.
2. Create the owner e-mail/password (or send an invite).
3. Supabase → **Authentication → Providers → Email**: disable **Allow new users
   to sign up** so there is no public registration.
4. Add the same e-mail to `ADMIN_EMAILS` in `.env.local` (and in Vercel), or add
   the user id to the allowlist table:

```sql
insert into public.admin_users (user_id, email)
select id, email from auth.users where email = 'owner@example.com'
on conflict (user_id) do nothing;
```

Prefer an invite instead of creating a password in the dashboard:

```bash
ADMIN_EMAIL=owner@example.com npm run admin:invite
```

The owner receives a Supabase invite link, sets a password, and signs in at
`/admin/login`. Non-allowlisted accounts are signed out immediately.

### 2.5 Changing questions

`lib/questions/data.ts` is the single source of truth. After editing it:

```bash
npm run db:seed:generate   # rewrites supabase/migrations/..._seed_questions.sql
npm run db:apply           # upserts the questions
```

The seed uses `on conflict (id) do update`, so existing answers are preserved.

---

## 3. Participant APIs

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/session` | `POST` | create profile + submission, return `sessionId` |
| `/api/session/[id]` | `GET` | profile, submission, all answers |
| `/api/session/[id]/answers` | `POST` | upsert one answer (validated, rate-limited) |
| `/api/session/[id]/complete` | `POST` | mark submission completed |
| `/api/session/[id]/skip-category` | `POST` | mark a category’s questions skipped |
| `/api/admin/export` | `GET` | CSV/JSON export, admin-only |

All routes return `503 { error: "not_configured" }` when Supabase env vars are
missing, so the UI can show an honest setup message.

---

## 4. Testing

```bash
npm run typecheck
npm run build
npm start
```

Manual checklist:

1. Landing → flower → registration → questionnaire.
2. Answer a text, single, multiple, yes/no, and custom-option question.
3. Refresh mid-questionnaire; confirm the answer and position are restored.
4. Skip a question, go back, edit it, and continue.
5. Skip part 2 when offered, or skip any individual question.
6. Open a flirty popup, use the flower/choice/envelope moments.
7. Finish and confirm the final letter and completion celebration.
8. Sign in at `/admin`; confirm the participant, answers, skipped/unanswered
   markers, progress, and timestamps.
9. Export CSV and JSON; open both files.
10. Confirm a non-admin Supabase user is rejected at `/admin/login`.

Until `SUPABASE_SERVICE_ROLE_KEY` is set, steps 1–7 stop at the registration
submit with the clear “الحفظ غير مهيأ بعد” / setup message, and the admin
dashboard shows the setup notice. This is intentional, not a fake success state.

---

## 5. Deploy to Vercel

1. Push the repository to GitHub/GitLab.
2. Vercel → **Add New → Project** → import the repository. Framework is detected
   as Next.js; no custom build command is needed.
3. Add the environment variables for **Production** (and Preview if desired):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_EMAILS`
   - `NEXT_PUBLIC_SITE_URL=https://your-domain.com`
4. Deploy.
5. In Supabase → **Authentication → URL Configuration**:
   - Site URL: `https://your-domain.com`
   - Redirect URLs: `https://your-domain.com/**`
6. Open `/admin/login`, sign in with the owner account, and verify the dashboard.
7. Complete one test questionnaire on the deployed site and confirm it appears in
   `/admin`.

CLI alternative (requires your Vercel login/approval):

```bash
npx vercel link
npx vercel env pull .env.local   # optional
npx vercel --prod
```

---

## 6. Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| Registration shows “الحفظ غير مهيأ بعد” | `SUPABASE_SERVICE_ROLE_KEY` missing; add it and restart |
| `/api/session` returns 503 | Same as above; all three Supabase env vars are required |
| Admin login says Supabase is not linked | URL + anon key missing; check `.env.local` / Vercel envs |
| “هذا الحساب لا يملك صلاحية الدخول” | Add the e-mail to `ADMIN_EMAILS` or the user id to `admin_users` |
| `db:apply` says password placeholder | Replace `[YOUR-DATABASE-PASSWORD]` with the real DB password |
| `db:apply` cannot connect | Use the pooler connection string; keep `sslmode=require` |
| Fonts look like Times New Roman | Google Fonts was unreachable during build; rebuild with network access |
| Next dev OOM on a small machine | Close other apps, or use `npm run build && npm start` |

---

## 7. What is still required

The app and migrations are ready, but the Supabase project provided so far only
includes the **public/publishable** key. The following are required to finish
the database, admin auth, and deployment:

1. **Supabase secret/service-role key** (`sb_secret_...` or the legacy
   `service_role` JWT) — for participant writes and admin reads.
2. **Database password** for the provided `postgresql://...` connection string —
   to run `npm run db:apply` (or a Supabase access token for the CLI).
3. **Owner e-mail** for the admin account and `ADMIN_EMAILS` (a password can be
   set through a Supabase invite; no need to share it in chat).
4. **Vercel authorization** (login or token) at deploy time.

Once those are available, the remaining sequence is: apply migrations → seed →
create/authorize the owner → set Vercel envs → deploy → run the end-to-end test
and verify the answers in `/admin`.
