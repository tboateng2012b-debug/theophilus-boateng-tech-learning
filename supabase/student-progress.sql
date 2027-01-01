-- THEOPHILUS BOATENG TECH LEARNING: private SHS student progress
-- Run this once in the Supabase SQL Editor for the connected project.
create table if not exists public.student_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.student_progress enable row level security;
revoke all on table public.student_progress from anon;
grant select, insert, update on table public.student_progress to authenticated;
drop policy if exists "Students read own progress" on public.student_progress;
drop policy if exists "Students insert own progress" on public.student_progress;
drop policy if exists "Students update own progress" on public.student_progress;
create policy "Students read own progress" on public.student_progress for select to authenticated using (auth.uid() = user_id);
create policy "Students insert own progress" on public.student_progress for insert to authenticated with check (auth.uid() = user_id);
create policy "Students update own progress" on public.student_progress for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
