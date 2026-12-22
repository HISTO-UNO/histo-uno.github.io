-- HISTO-UNO live registration counter migration
-- Run this once in Supabase SQL Editor for an existing project.
alter table public.site_statistics
  add column if not exists new_account_registrations bigint not null default 0;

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
  update public.player_profiles
    set visits = visits + 1
    where user_id = auth.uid();
  update public.site_statistics
    set new_account_registrations = new_account_registrations + 1
    where id = 1
    returning new_account_registrations into v_total;
  return coalesce(v_total, 0);
end;
$$;

revoke all on function public.record_new_account_registration() from public;
grant execute on function public.record_new_account_registration() to authenticated;
