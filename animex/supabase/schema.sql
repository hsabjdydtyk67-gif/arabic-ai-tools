-- ANIME X — Supabase schema (run in Supabase SQL editor)
-- Enables cloud accounts + synced lists/progress/collections.
-- The frontend must only ever use the anon key; RLS below protects rows.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  avatar text not null default '🦊',
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.list_entries (
  user_id uuid not null references auth.users(id) on delete cascade,
  media_id text not null,               -- AniList id (or mal-<id>)
  media_type text not null check (media_type in ('ANIME','MANGA')),
  status text not null check (status in ('WATCHING','COMPLETED','PLANNED','PAUSED','DROPPED')),
  snapshot jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, media_id)
);

create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  media_id text not null,
  snapshot jsonb not null default '{}',
  created_at timestamptz not null default now(),
  primary key (user_id, media_id)
);

create table if not exists public.progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  media_id text not null,
  kind text not null check (kind in ('watch','read')),
  episode int, position_seconds numeric, chapter int, page int,
  snapshot jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, media_id, kind)
);

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  items text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.app_settings (
  id int primary key default 1 check (id = 1),
  announcement text not null default '',
  featured_ids int[] not null default '{}',
  hidden_genres text[] not null default '{}',
  providers jsonb not null default '[]'
);
insert into public.app_settings (id) values (1) on conflict do nothing;

alter table public.profiles enable row level security;
alter table public.list_entries enable row level security;
alter table public.favorites enable row level security;
alter table public.progress enable row level security;
alter table public.collections enable row level security;
alter table public.app_settings enable row level security;

-- Users manage only their own rows
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own list" on public.list_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own favorites" on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own progress" on public.progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own collections" on public.collections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- App settings: readable by everyone, writable by admins only
create policy "read settings" on public.app_settings for select using (true);
create policy "admin writes settings" on public.app_settings
  for update using (exists (select 1 from public.profiles p
                             where p.id = auth.uid() and p.role = 'admin'));

-- Auto-create a profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name',''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
