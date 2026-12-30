-- CINEX database schema (Supabase/Postgres). Run in Supabase SQL editor.
create extension if not exists pgcrypto;
create table if not exists profiles(id uuid primary key references auth.users(id) on delete cascade,
 name text, avatar_url text, bio text, lang text default 'ar', is_kids boolean default false, created_at timestamptz default now());
create table if not exists movies(id bigint generated always as identity primary key,title text not null,original_title text,
 year int,rating numeric,poster_url text,backdrop_url text,summary text,language text,country text,runtime int,age_rating text,created_at timestamptz default now());
create table if not exists series(id bigint generated always as identity primary key,title text not null,original_title text,
 year int,rating numeric,poster_url text,backdrop_url text,summary text,language text,country text,status text,created_at timestamptz default now());
create table if not exists seasons(id bigint generated always as identity primary key,series_id bigint references series(id) on delete cascade,number int,title text);
create table if not exists episodes(id bigint generated always as identity primary key,season_id bigint references seasons(id) on delete cascade,
 number int,title text,summary text,runtime int,airdate date,still_url text);
create table if not exists genres(id bigint generated always as identity primary key,name text unique);
create table if not exists countries(id bigint generated always as identity primary key,name text unique,code text);
create table if not exists cast_members(id bigint generated always as identity primary key,name text,character_name text,photo_url text,
 movie_id bigint references movies(id) on delete cascade,series_id bigint references series(id) on delete cascade);
create table if not exists watch_history(id bigint generated always as identity primary key,user_id uuid references auth.users(id) on delete cascade,
 item_ref text not null,watched_at timestamptz default now());
create table if not exists watch_progress(user_id uuid references auth.users(id) on delete cascade,item_ref text not null,
 position_seconds numeric default 0,duration_seconds numeric,updated_at timestamptz default now(),primary key(user_id,item_ref));
create table if not exists watchlists(id bigint generated always as identity primary key,user_id uuid references auth.users(id) on delete cascade,
 name text not null,is_public boolean default false,items jsonb default '[]',created_at timestamptz default now());
create table if not exists favorites(user_id uuid references auth.users(id) on delete cascade,item_ref text not null,primary key(user_id,item_ref));
create table if not exists ratings(user_id uuid references auth.users(id) on delete cascade,item_ref text not null,stars int check(stars between 1 and 5),primary key(user_id,item_ref));
create table if not exists reviews(id bigint generated always as identity primary key,user_id uuid references auth.users(id) on delete cascade,
 item_ref text not null,body text,stars int,created_at timestamptz default now());
create table if not exists posts(id bigint generated always as identity primary key,user_id uuid references auth.users(id) on delete cascade,
 body text not null,likes int default 0,created_at timestamptz default now());
create table if not exists comments(id bigint generated always as identity primary key,post_id bigint references posts(id) on delete cascade,
 user_id uuid references auth.users(id) on delete cascade,body text not null,created_at timestamptz default now());
create table if not exists follows(follower uuid references auth.users(id) on delete cascade,followed uuid references auth.users(id) on delete cascade,primary key(follower,followed));
create table if not exists notifications(id bigint generated always as identity primary key,user_id uuid references auth.users(id) on delete cascade,
 body text,is_read boolean default false,created_at timestamptz default now());
create table if not exists subscriptions(id bigint generated always as identity primary key,user_id uuid references auth.users(id) on delete cascade,
 plan text,status text,current_period_end timestamptz);
create table if not exists playback_sources(id bigint generated always as identity primary key,item_ref text not null,provider text,
 kind text check(kind in ('hls','dash','mp4')),quality text,region text,language text);
create table if not exists subtitle_tracks(id bigint generated always as identity primary key,source_id bigint references playback_sources(id) on delete cascade,language text,url text);
create table if not exists audio_tracks(id bigint generated always as identity primary key,source_id bigint references playback_sources(id) on delete cascade,language text,label text);
create table if not exists reports(id bigint generated always as identity primary key,reporter uuid references auth.users(id) on delete set null,
 target_type text,target_id text,reason text,status text default 'open',created_at timestamptz default now());
create table if not exists party_rooms(id uuid primary key default gen_random_uuid(),host uuid references auth.users(id) on delete cascade,
 code text unique,item_ref text,position_seconds numeric default 0,is_playing boolean default false,created_at timestamptz default now());
create table if not exists party_participants(room_id uuid references party_rooms(id) on delete cascade,
 user_id uuid references auth.users(id) on delete cascade,primary key(room_id,user_id));
create table if not exists admin_roles(user_id uuid references auth.users(id) on delete cascade,
 role text check(role in ('super','content','moderator','support')),primary key(user_id,role));
create index if not exists idx_progress_user on watch_progress(user_id);
create index if not exists idx_posts_created on posts(created_at desc);
create index if not exists idx_episodes_season on episodes(season_id,number);
-- Row Level Security: users own their private rows; public read for catalog/community.
alter table profiles enable row level security;
alter table watch_progress enable row level security;
alter table watch_history enable row level security;
alter table favorites enable row level security;
alter table ratings enable row level security;
alter table watchlists enable row level security;
alter table notifications enable row level security;
alter table posts enable row level security;
alter table comments enable row level security;
alter table movies enable row level security;
alter table series enable row level security;
create policy "own profile" on profiles for all using(auth.uid()=id) with check(auth.uid()=id);
create policy "own progress" on watch_progress for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "own history" on watch_history for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "own favorites" on favorites for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "own ratings" on ratings for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "own or public lists" on watchlists for select using(is_public or auth.uid()=user_id);
create policy "own lists write" on watchlists for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "own notifications" on notifications for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "read posts" on posts for select using(true);
create policy "write own posts" on posts for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "read comments" on comments for select using(true);
create policy "write own comments" on comments for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "read movies" on movies for select using(true);
create policy "read series" on series for select using(true);
