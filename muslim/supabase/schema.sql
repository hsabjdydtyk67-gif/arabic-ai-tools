-- MUSLIM app — Supabase schema. Run in Supabase Dashboard > SQL Editor.
-- Auth is provided by Supabase Auth (auth.users). Enable Email provider there.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text, language text default 'ar', theme text default 'light',
  reciter text default 'ar.alafasy', city text, country text,
  is_admin boolean default false, created_at timestamptz default now()
);
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  surah int not null check (surah between 1 and 114), ayah int not null,
  note text, created_at timestamptz default now(), unique(user_id, surah, ayah)
);
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null, ref text not null, payload jsonb default '{}',
  created_at timestamptz default now(), unique(user_id, kind, ref)
);
create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_surah int, last_ayah int, completed_lessons jsonb default '[]',
  checklist jsonb default '{}', updated_at timestamptz default now()
);
create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text, score int, total int, created_at timestamptz default now()
);
create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null, title text not null, body text, source text,
  published boolean default false, created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.bookmarks enable row level security;
alter table public.favorites enable row level security;
alter table public.progress enable row level security;
alter table public.quiz_results enable row level security;
alter table public.content_items enable row level security;

create policy "own profile" on public.profiles for all using (auth.uid()=id) with check (auth.uid()=id);
create policy "own bookmarks" on public.bookmarks for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "own favorites" on public.favorites for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "own progress" on public.progress for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "own quiz" on public.quiz_results for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "read published content" on public.content_items for select using (published=true);
create policy "admins manage content" on public.content_items for all
  using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_admin))
  with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_admin));

-- Auto-create a profile on signup
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id) values(new.id) on conflict do nothing; return new; end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
