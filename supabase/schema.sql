-- MatchPrep — run in Supabase SQL Editor or via migration
-- Requires: Supabase project with Auth enabled

-- Extensions
create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type public.observation_category as enum (
    'identity',
    'strength',
    'weakness',
    'pressing',
    'attacking',
    'set_piece'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.importance_level as enum (
    'low',
    'medium',
    'high',
    'critical'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.threat_level as enum (
    'low',
    'medium',
    'high'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.set_piece_kind as enum (
    'corner_attack',
    'corner_defend',
    'free_kick',
    'throw_in',
    'penalty',
    'other'
  );
exception
  when duplicate_object then null;
end $$;

-- Teams (opponents)
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_name text,
  league text,
  identity_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Matches
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  match_date timestamptz not null,
  competition text,
  venue text,
  label text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists matches_team_id_idx on public.matches (team_id);
create index if not exists matches_match_date_idx on public.matches (match_date desc);

-- Observations
create table if not exists public.observations (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  minute int,
  category public.observation_category not null,
  title text not null,
  description text,
  importance public.importance_level not null default 'medium',
  recommendation text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists observations_match_id_idx on public.observations (match_id);
create index if not exists observations_category_idx on public.observations (category);
create index if not exists observations_importance_idx on public.observations (importance);

-- Key players
create table if not exists public.key_players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  name text not null,
  position text,
  notes text,
  threat public.threat_level not null default 'medium',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists key_players_team_id_idx on public.key_players (team_id);

-- Set pieces (structured warnings per opponent)
create table if not exists public.set_pieces (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  kind public.set_piece_kind not null default 'other',
  label text,
  notes text not null default '',
  risk public.importance_level not null default 'medium',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists set_pieces_team_id_idx on public.set_pieces (team_id);

-- Updated_at triggers
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists teams_updated_at on public.teams;
create trigger teams_updated_at before update on public.teams
  for each row execute function public.set_updated_at();

drop trigger if exists matches_updated_at on public.matches;
create trigger matches_updated_at before update on public.matches
  for each row execute function public.set_updated_at();

drop trigger if exists observations_updated_at on public.observations;
create trigger observations_updated_at before update on public.observations
  for each row execute function public.set_updated_at();

drop trigger if exists key_players_updated_at on public.key_players;
create trigger key_players_updated_at before update on public.key_players
  for each row execute function public.set_updated_at();

drop trigger if exists set_pieces_updated_at on public.set_pieces;
create trigger set_pieces_updated_at before update on public.set_pieces
  for each row execute function public.set_updated_at();

-- Row Level Security
alter table public.teams enable row level security;
alter table public.matches enable row level security;
alter table public.observations enable row level security;
alter table public.key_players enable row level security;
alter table public.set_pieces enable row level security;

-- Internal staff: any authenticated user can manage data
create policy "teams_authenticated_all"
  on public.teams for all
  to authenticated
  using (true) with check (true);

create policy "matches_authenticated_all"
  on public.matches for all
  to authenticated
  using (true) with check (true);

create policy "observations_authenticated_all"
  on public.observations for all
  to authenticated
  using (true) with check (true);

create policy "key_players_authenticated_all"
  on public.key_players for all
  to authenticated
  using (true) with check (true);

create policy "set_pieces_authenticated_all"
  on public.set_pieces for all
  to authenticated
  using (true) with check (true);

-- Storage: optional media bucket (crests, clips)
insert into storage.buckets (id, name, public)
values ('matchprep-media', 'matchprep-media', false)
on conflict (id) do nothing;

create policy "matchprep_media_authenticated_rw"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'matchprep-media')
  with check (bucket_id = 'matchprep-media');
