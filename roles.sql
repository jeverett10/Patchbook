-- Patchbook: campus permissions and the Settings page.
-- Run upgrade.sql and events.sql first, then paste this into Supabase > SQL Editor and Run. Safe to run more than once.
-- If you ever run upgrade.sql or events.sql again, run this one again afterwards.

-- superadmin: edits everything and manages people. campuses: where everyone else may edit.
-- The first run makes your current admins superadmins and puts everyone else at West Des Moines.
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'members' and column_name = 'super') then
    alter table public.members add column super boolean not null default false;
    alter table public.members add column campuses text[] not null default '{}';
    update public.members set super = is_admin;
    update public.members set campuses = '{West Des Moines}' where not view_only;
  end if;
end $$;

create or replace function public.is_super() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where email = lower(auth.jwt() ->> 'email') and super and not view_only) $$;

-- is_admin now means "may add and remove patches" (at their own campuses)
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where email = lower(auth.jwt() ->> 'email') and (is_admin or super) and not view_only) $$;

create or replace function public.can_edit_campus(p_campus text) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where email = lower(auth.jwt() ->> 'email') and not view_only and (super or p_campus = any (campuses))) $$;

create or replace function public.can_edit_event(p_event text) returns boolean language sql stable security definer set search_path = '' as
$$ select public.is_super() or exists (select 1 from public.events e where e.id = p_event and public.can_edit_campus(e.campus)) $$;

-- ---- what each person may change -------------------------------------------
drop policy if exists "members add items" on public.items;
create policy "members add items" on public.items for insert to authenticated with check (public.can_edit_event(event));
drop policy if exists "members change items" on public.items;
create policy "members change items" on public.items for update to authenticated
  using (public.can_edit_event(event)) with check (public.can_edit_event(event));

drop policy if exists "admins add patch" on public.patch;
create policy "admins add patch" on public.patch for insert to authenticated with check (public.is_super());
drop policy if exists "admins change patch" on public.patch;
create policy "admins change patch" on public.patch for update to authenticated using (public.is_super()) with check (public.is_super());

drop policy if exists "admins change events" on public.events;
create policy "admins change events" on public.events for update to authenticated
  using (public.is_admin() and public.can_edit_campus(campus)) with check (public.is_admin() and public.can_edit_campus(campus));

-- a new patch can only be made for a campus you can edit
create or replace function public.check_new_event() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.jwt() ->> 'email' is not null and not public.can_edit_campus(new.campus) then
    raise exception 'You can only add patches for your own campus';
  end if;
  return new;
end $$;
drop trigger if exists check_new_event on public.events;
create trigger check_new_event before insert on public.events for each row execute function public.check_new_event();

drop policy if exists "editors add files" on public.files;
create policy "editors add files" on public.files for insert to authenticated
  with check (public.can_edit_event(event) and uploaded_by = auth.jwt() ->> 'email' and split_part(path, '/', 1) = event);
drop policy if exists "admins remove files" on public.files;
create policy "admins remove files" on public.files for delete to authenticated
  using (public.is_admin() and public.can_edit_event(event));
drop policy if exists "showfiles add" on storage.objects;
create policy "showfiles add" on storage.objects for insert to authenticated
  with check (bucket_id = 'showfiles' and public.can_edit_event(split_part(name, '/', 1)));
drop policy if exists "showfiles remove" on storage.objects;
create policy "showfiles remove" on storage.objects for delete to authenticated
  using (bucket_id = 'showfiles' and public.is_admin() and public.can_edit_event(split_part(name, '/', 1)));

-- ---- managing people (superadmins only) ------------------------------------
create or replace function public.list_members()
returns table (email text, username text, is_admin boolean, super boolean, view_only boolean, campuses text[])
language sql stable security definer set search_path = '' as
$$ select m.email, m.username, m.is_admin, m.super, m.view_only, m.campuses from public.members m where public.is_super() order by m.email $$;

create or replace function public.save_member(p_email text, p_campuses text[], p_admin boolean, p_super boolean, p_view boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(p_email));
begin
  if not public.is_super() then raise exception 'Only a superadmin can change people'; end if;
  if e !~ '^[^@ ]+@[^@ ]+$' then raise exception 'That is not an email address'; end if;
  if e = lower(auth.jwt() ->> 'email') and (not p_super or p_view) then raise exception 'You cannot remove your own superadmin access'; end if;
  insert into public.members (email, campuses, is_admin, super, view_only) values (e, coalesce(p_campuses, '{}'), p_admin, p_super, p_view)
  on conflict (email) do update set campuses = excluded.campuses, is_admin = excluded.is_admin, super = excluded.super, view_only = excluded.view_only;
end $$;

create or replace function public.remove_member(p_email text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_super() then raise exception 'Only a superadmin can change people'; end if;
  if lower(p_email) = lower(auth.jwt() ->> 'email') then raise exception 'You cannot remove yourself'; end if;
  delete from public.members where email = lower(p_email);
end $$;

revoke all on function public.list_members(), public.save_member(text, text[], boolean, boolean, boolean), public.remove_member(text) from public, anon;
grant execute on function public.list_members(), public.save_member(text, text[], boolean, boolean, boolean), public.remove_member(text) to authenticated;

-- ---- keep the member list right when someone changes their email -----------
create or replace function public.follow_email_change() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if lower(new.email) is distinct from lower(old.email) then
    update public.members set email = lower(new.email) where email = lower(old.email);
    update public.history set replaced_by = new.email where lower(replaced_by) = lower(old.email);
    update public.files set uploaded_by = new.email where lower(uploaded_by) = lower(old.email);
  end if;
  return new;
end $$;
drop trigger if exists follow_email_change on auth.users;
create trigger follow_email_change after update of email on auth.users for each row execute function public.follow_email_change();
