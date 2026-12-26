-- Patchbook: more than one patch. Run upgrade.sql first, then paste this into Supabase > SQL Editor and Run.
-- Safe to run more than once.
create table if not exists public.events (
  id text primary key, campus text not null, venue text not null, name text not null,
  hidden boolean not null default false, created_at timestamptz not null default now()
);
insert into public.events (id, campus, venue, name)
  values ('wdm-wc-christmas-2026', 'West Des Moines', 'Worship Center', 'Christmas 2026') on conflict (id) do nothing;

alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
grant select, update on public.events to authenticated;
drop policy if exists "members read events" on public.events;
create policy "members read events" on public.events for select to authenticated using (public.is_member());
drop policy if exists "admins change events" on public.events;
create policy "admins change events" on public.events for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- copying a patch should not fill the history with "added" lines
create or replace function public.log_new_item() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if current_setting('patchbook.copying', true) = '1' then return null; end if;
  insert into public.history (event, kind, id, value, deleted, replaced_by)
  values (new.event, new.kind, new.id, null, null, new.updated_by);
  return null;
end $$;

-- a new patch, either copied from another one or from an imported spreadsheet, all or nothing
create or replace function public.create_event(p_id text, p_campus text, p_venue text, p_name text,
  p_from text, p_sheets jsonb, p_boxes jsonb, p_acts boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Only an admin can add a patch'; end if;
  if trim(p_campus) = '' or trim(p_venue) = '' or trim(p_name) = '' then raise exception 'Campus, venue and name are needed'; end if;
  insert into public.events (id, campus, venue, name) values (p_id, trim(p_campus), trim(p_venue), trim(p_name));
  perform set_config('patchbook.copying', '1', true);
  if p_from is not null then
    insert into public.patch (event, key, value) select p_id, key, value from public.patch where event = p_from;
    if not found then raise exception 'There is no patch to copy'; end if;
    insert into public.items (event, kind, id, pos, value)
      select p_id, kind, id, pos,
             case when kind = 'act' then value || '{"done": false, "when": "", "rehearsal": ""}'::jsonb else value end
      from public.items where event = p_from and not deleted and (kind <> 'act' or p_acts);
  else
    if p_sheets is null or jsonb_typeof(p_sheets) <> 'array' then raise exception 'No spreadsheet to import'; end if;
    insert into public.patch (event, key, value) values
      (p_id, 'sheets', p_sheets), (p_id, 'data', '{}'), (p_id, 'labels', '{}'), (p_id, 'issues', '[]');
    insert into public.items (event, kind, id, pos, value)
      select p_id, 'box', 'box' || (n - 1), n, v from jsonb_array_elements(coalesce(p_boxes, '[]')) with ordinality as b(v, n);
  end if;
  perform set_config('patchbook.copying', '', true);
end $$;
revoke all on function public.create_event(text, text, text, text, text, jsonb, jsonb, boolean) from public, anon;
grant execute on function public.create_event(text, text, text, text, text, jsonb, jsonb, boolean) to authenticated;