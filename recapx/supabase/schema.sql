-- RECAP X STUDIO — Supabase schema (optional cloud layer)
-- Run in Supabase SQL Editor after creating a project. Enable RLS everywhere.
create extension if not exists pgcrypto;

create table if not exists public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text, avatar_url text, language text default 'ar',
  created_at timestamptz default now()
);
create table if not exists public.projects(
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  anime_title text not null, anime_external_id text, season int default 1,
  episode int default 1, narration_language text default 'fusha',
  narration_style text default 'epic', target_minutes int default 8,
  status text default 'in_production', archived boolean default false,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists public.episodes(
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  episode_number int not null, checklist jsonb default '{}'::jsonb,
  analysis jsonb default '{}'::jsonb, created_at timestamptz default now(),
  unique(project_id, episode_number)
);
create table if not exists public.scripts(
  id uuid primary key default gen_random_uuid(),
  episode_id uuid not null references public.episodes(id) on delete cascade,
  sections jsonb not null default '[]'::jsonb, version int default 1,
  created_at timestamptz default now()
);
create table if not exists public.assets(
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null, category text, mime_type text, size_bytes bigint,
  duration_seconds numeric, storage_path text, rights_note text,
  created_at timestamptz default now()
);
create table if not exists public.scenes(
  id uuid primary key default gen_random_uuid(),
  episode_id uuid not null references public.episodes(id) on delete cascade,
  scene_number int not null, narration_text text, visual_description text,
  duration_seconds numeric default 5, camera text, transition text,
  asset_id uuid references public.assets(id), approved boolean default false
);
create table if not exists public.story_memory(
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  kind text not null check(kind in ('character','term','event')),
  name text not null, pronunciation text, relations text,
  abilities text, notes text, created_at timestamptz default now()
);
create table if not exists public.exports(
  id uuid primary key default gen_random_uuid(),
  episode_id uuid not null references public.episodes(id) on delete cascade,
  file_name text, format text, width int, height int,
  size_bytes bigint, duration_seconds numeric, storage_path text,
  created_at timestamptz default now()
);
create table if not exists public.jobs(
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check(kind in ('render','tts','analyze')),
  status text default 'queued', payload jsonb default '{}'::jsonb,
  result jsonb, error text, created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_projects_owner on public.projects(owner_id);
create index if not exists idx_episodes_project on public.episodes(project_id);
create index if not exists idx_assets_project on public.assets(project_id);
create index if not exists idx_jobs_owner_status on public.jobs(owner_id,status);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.episodes enable row level security;
alter table public.scripts enable row level security;
alter table public.assets enable row level security;
alter table public.scenes enable row level security;
alter table public.story_memory enable row level security;
alter table public.exports enable row level security;
alter table public.jobs enable row level security;

create policy "own profile" on public.profiles for all
  using (auth.uid()=id) with check (auth.uid()=id);
create policy "own projects" on public.projects for all
  using (auth.uid()=owner_id) with check (auth.uid()=owner_id);
create policy "own episodes" on public.episodes for all
  using (exists(select 1 from public.projects p where p.id=project_id and p.owner_id=auth.uid()))
  with check (exists(select 1 from public.projects p where p.id=project_id and p.owner_id=auth.uid()));
create policy "own assets" on public.assets for all
  using (auth.uid()=owner_id) with check (auth.uid()=owner_id);
create policy "own jobs" on public.jobs for all
  using (auth.uid()=owner_id) with check (auth.uid()=owner_id);
-- scripts/scenes/story_memory/exports inherit via episode/project ownership:
create policy "own scripts" on public.scripts for all
  using (exists(select 1 from public.episodes e join public.projects p on p.id=e.project_id
                where e.id=episode_id and p.owner_id=auth.uid()));
create policy "own scenes" on public.scenes for all
  using (exists(select 1 from public.episodes e join public.projects p on p.id=e.project_id
                where e.id=episode_id and p.owner_id=auth.uid()));
create policy "own memory" on public.story_memory for all
  using (exists(select 1 from public.projects p where p.id=project_id and p.owner_id=auth.uid()));
create policy "own exports" on public.exports for all
  using (exists(select 1 from public.episodes e join public.projects p on p.id=e.project_id
                where e.id=episode_id and p.owner_id=auth.uid()));
