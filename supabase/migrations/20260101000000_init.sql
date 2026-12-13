-- ═══════════════════════════════════════════════════════════════
-- A Little About You ♡ — initial schema
-- Run this migration in the Supabase SQL editor or with the CLI.
-- ═══════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ── updated_at helper ─────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── profiles ──────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique,
  nickname text not null check (char_length(trim(nickname)) between 1 and 60),
  age_range text,
  mood text,
  social_personality text,
  preferred_depth text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'Anonymous participant profiles. session_id is the private bearer token held by the participant.';

-- ── questions ─────────────────────────────────────────────────
create table if not exists public.questions (
  id text primary key,
  question_number integer not null unique check (question_number between 1 and 25),
  category text not null,
  question_text text not null,
  question_type text not null check (
    question_type in (
      'single',
      'multiple',
      'short_text',
      'long_text',
      'yes_no',
      'optional_custom'
    )
  ),
  options jsonb,
  is_optional boolean not null default true,
  display_order integer not null unique,
  created_at timestamptz not null default now()
);

-- ── submissions ───────────────────────────────────────────────
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.profiles(session_id)
    on delete cascade,
  completion_status text not null default 'in_progress'
    check (completion_status in ('in_progress', 'completed')),
  completed_at timestamptz,
  last_activity_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── answers ───────────────────────────────────────────────────
create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.profiles(session_id)
    on delete cascade,
  question_id text not null references public.questions(id) on delete cascade,
  answer_text text,
  answer_json jsonb,
  is_skipped boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (session_id, question_id)
);

comment on column public.answers.is_skipped is
  'True when the participant intentionally skipped the question. Unanswered questions have no row.';

-- ── admin allowlist ───────────────────────────────────────────
-- The owner can be authorized either by ADMIN_EMAILS in the env or by
-- inserting their Supabase auth user id into this table.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ── triggers ──────────────────────────────────────────────────
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists answers_set_updated_at on public.answers;
create trigger answers_set_updated_at
before update on public.answers
for each row execute function public.set_updated_at();

drop trigger if exists submissions_set_updated_at on public.submissions;
create trigger submissions_set_updated_at
before update on public.submissions
for each row execute function public.set_updated_at();

-- ── indexes ───────────────────────────────────────────────────
create index if not exists answers_session_id_idx
  on public.answers (session_id);
create index if not exists answers_question_id_idx
  on public.answers (question_id);
create index if not exists submissions_status_idx
  on public.submissions (completion_status);
create index if not exists submissions_last_activity_idx
  on public.submissions (last_activity_at desc);
create index if not exists profiles_created_at_idx
  on public.profiles (created_at desc);

-- ── Row Level Security ────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.questions enable row level security;
alter table public.submissions enable row level security;
alter table public.answers enable row level security;
alter table public.admin_users enable row level security;

-- Questions are public reference data.
drop policy if exists "Questions are publicly readable" on public.questions;
create policy "Questions are publicly readable"
  on public.questions for select
  to anon, authenticated
  using (true);

-- Only authenticated admins can read participant data from the client.
drop policy if exists "Admins can read profiles" on public.profiles;
create policy "Admins can read profiles"
  on public.profiles for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can read submissions" on public.submissions;
create policy "Admins can read submissions"
  on public.submissions for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can read answers" on public.answers;
create policy "Admins can read answers"
  on public.answers for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can read admin users" on public.admin_users;
create policy "Admins can read admin users"
  on public.admin_users for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- There are intentionally NO insert/update/delete policies for anon or
-- authenticated users. Every write goes through the server API using the
-- service role key, which never reaches the browser.

-- ── Admin overview view ───────────────────────────────────────
-- security_invoker means the view respects the caller's RLS, so this is
-- safe for authenticated admins and for the server service role.
drop view if exists public.participant_overview;
create view public.participant_overview
with (security_invoker = true)
as
select
  p.session_id,
  p.nickname,
  p.age_range,
  p.mood,
  p.social_personality,
  p.preferred_depth,
  p.created_at,
  p.updated_at,
  s.completion_status,
  s.completed_at,
  s.last_activity_at,
  coalesce(a.answered_count, 0)::integer as answered_count,
  coalesce(a.skipped_count, 0)::integer as skipped_count,
  coalesce(a.total_answers, 0)::integer as total_answers
from public.profiles p
join public.submissions s on s.session_id = p.session_id
left join lateral (
  select
    count(*) filter (
      where not a.is_skipped
        and (a.answer_text is not null or a.answer_json is not null)
    ) as answered_count,
    count(*) filter (where a.is_skipped) as skipped_count,
    count(*) as total_answers
  from public.answers a
  where a.session_id = p.session_id
) a on true;

revoke all on public.participant_overview from anon;
grant select on public.participant_overview to authenticated, service_role;

-- Explicit privileges. RLS still restricts rows for everything except the
-- server-side service role.
grant select on public.questions to anon, authenticated, service_role;
grant select on public.profiles, public.submissions, public.answers,
  public.admin_users, public.participant_overview to authenticated, service_role;
grant all on public.profiles, public.submissions, public.answers,
  public.questions, public.admin_users to service_role;
