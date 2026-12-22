-- HISTO-UNO: nickname/password auth uses Supabase Auth with a hidden synthetic email.
-- In Supabase Dashboard -> Authentication -> Providers -> Email, turn OFF
-- "Confirm email" so users can create accounts without an email inbox.
-- No Google OAuth provider is used by this project.

create extension if not exists pgcrypto;

create table if not exists public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null unique,
  score integer not null default 0 check (score >= 0),
  visits bigint not null default 0 check (visits >= 0),
  reading_count integer not null default 0 check (reading_count >= 0),
  solved_count integer not null default 0 check (solved_count >= 0),
  completed_challenges text[] not null default '{}',
  read_profiles text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.player_profiles add column if not exists score integer not null default 0;
alter table public.player_profiles add column if not exists visits bigint not null default 0;
alter table public.player_profiles add column if not exists reading_count integer not null default 0;
alter table public.player_profiles add column if not exists solved_count integer not null default 0;
alter table public.player_profiles add column if not exists completed_challenges text[] not null default '{}';
alter table public.player_profiles add column if not exists read_profiles text[] not null default '{}';

create table if not exists public.player_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_key text not null,
  activity_type text not null check (activity_type in ('read', 'challenge')),
  points integer not null check (points between 0 and 20),
  created_at timestamptz not null default now(),
  unique (user_id, activity_key)
);

create table if not exists public.site_statistics (
  id smallint primary key check (id = 1),
  total_visits bigint not null default 0,
  new_account_registrations bigint not null default 0
);
insert into public.site_statistics (id, total_visits) values (1, 0) on conflict (id) do nothing;
alter table public.site_statistics add column if not exists new_account_registrations bigint not null default 0;

-- Keep the prior QR challenge/code tables, if they already exist.
create table if not exists public.challenge_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  profile_code text not null,
  challenge_number smallint not null check (challenge_number between 1 and 3),
  attempted boolean not null default false,
  is_correct boolean not null default false,
  earned_code_character text,
  attempted_at timestamptz,
  solved_at timestamptz,
  primary key (user_id, profile_code, challenge_number)
);

create table if not exists public.profile_code_results (
  user_id uuid not null references auth.users(id) on delete cascade,
  profile_code text not null,
  entered_code text,
  is_solved boolean not null default false,
  points_awarded integer not null default 0,
  solved_at timestamptz,
  primary key (user_id, profile_code)
);

alter table public.player_profiles enable row level security;
alter table public.player_activity enable row level security;
alter table public.site_statistics enable row level security;
alter table public.challenge_progress enable row level security;
alter table public.profile_code_results enable row level security;

-- Authenticated users may read the leaderboard, but only edit their own profile.
do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='player_profiles' and policyname='histo_profiles_read_leaderboard') then
    create policy histo_profiles_read_leaderboard on public.player_profiles for select to authenticated using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='player_profiles' and policyname='histo_profiles_insert_own') then
    create policy histo_profiles_insert_own on public.player_profiles for insert to authenticated with check (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='player_profiles' and policyname='histo_profiles_update_own') then
    create policy histo_profiles_update_own on public.player_profiles for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='player_activity' and policyname='histo_activity_read_own') then
    create policy histo_activity_read_own on public.player_activity for select to authenticated using (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='site_statistics' and policyname='histo_site_stats_read') then
    create policy histo_site_stats_read on public.site_statistics for select to authenticated using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='challenge_progress' and policyname='histo_challenge_owner') then
    create policy histo_challenge_owner on public.challenge_progress for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='profile_code_results' and policyname='histo_code_owner') then
    create policy histo_code_owner on public.profile_code_results for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

-- One counted visit per browser tab session (the client sends this once after login).
create or replace function public.record_site_visit()
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total bigint;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  update public.player_profiles set visits = visits + 1 where user_id = auth.uid();
  update public.site_statistics set total_visits = total_visits + 1 where id = 1 returning total_visits into v_total;
  return coalesce(v_total, 0);
end;
$$;

-- Count exactly one site visit when a genuinely new nickname account is created.
-- Ordinary logins do not call this function.
create or replace function public.record_new_account_registration()
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total bigint;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  update public.player_profiles set visits = visits + 1 where user_id = auth.uid();
  update public.site_statistics
    set new_account_registrations = new_account_registrations + 1
    where id = 1
    returning new_account_registrations into v_total;
  return coalesce(v_total, 0);
end;
$$;

revoke all on function public.record_new_account_registration() from public;
grant execute on function public.record_new_account_registration() to authenticated;

-- Award each activity key once per account; repeated submissions cannot farm points.
create or replace function public.award_histo_points(
  p_activity_key text,
  p_activity_type text,
  p_points integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inserted integer;
  v_profile_code text;
  v_challenge_number text;
  v_read_code text;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_activity_key is null or length(p_activity_key) < 3 or length(p_activity_key) > 180 then
    raise exception 'Invalid activity key';
  end if;
  if p_activity_type not in ('read', 'challenge') then raise exception 'Invalid activity type'; end if;
  if p_activity_type = 'read' then
    if p_activity_key !~ '^read:[A-Za-z0-9_-]+$' or p_points <> 3 then
      raise exception 'Invalid reading reward';
    end if;
  elsif p_activity_key ~ '^challenge-set:[A-Za-z0-9_-]+$' then
    if p_points <> 5 then raise exception 'Invalid completion reward'; end if;
  elsif p_activity_key ~ '^challenge:[A-Za-z0-9_-]+:[1-3]$' then
    if p_points <> 10 then raise exception 'Invalid challenge reward'; end if;
  else
    raise exception 'Invalid challenge key';
  end if;

  insert into public.player_activity (user_id, activity_key, activity_type, points)
  values (auth.uid(), p_activity_key, p_activity_type, p_points)
  on conflict (user_id, activity_key) do nothing;
  get diagnostics v_inserted = row_count;

  if v_inserted = 0 then return false; end if;

  if p_activity_type = 'read' and p_activity_key like 'read:%' then
    v_read_code := substring(p_activity_key from 6);
    update public.player_profiles
      set score = score + p_points,
          reading_count = reading_count + 1,
          read_profiles = case when v_read_code = any(read_profiles) then read_profiles else array_append(read_profiles, v_read_code) end
      where user_id = auth.uid();
  elsif p_activity_type = 'challenge' and p_activity_key like 'challenge:%:%' and p_activity_key not like 'challenge-set:%' then
    v_profile_code := split_part(p_activity_key, ':', 2);
    v_challenge_number := split_part(p_activity_key, ':', 3);
    update public.player_profiles
      set score = score + p_points,
          solved_count = solved_count + 1,
          completed_challenges = case
            when (v_profile_code || ':' || v_challenge_number) = any(completed_challenges) then completed_challenges
            else array_append(completed_challenges, v_profile_code || ':' || v_challenge_number)
          end
      where user_id = auth.uid();
  else
    update public.player_profiles set score = score + p_points where user_id = auth.uid();
  end if;
  return true;
end;
$$;

revoke all on function public.record_site_visit() from public;
revoke all on function public.award_histo_points(text, text, integer) from public;
grant execute on function public.record_site_visit() to authenticated;
grant execute on function public.award_histo_points(text, text, integer) to authenticated;
