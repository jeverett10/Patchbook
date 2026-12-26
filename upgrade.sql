-- Patchbook upgrade: usernames, change history and show file backups.
-- Paste into Supabase > SQL Editor and Run. Safe to run more than once.

-- Waves entries (in case this was not run earlier)
alter table public.items drop constraint if exists items_kind_check;
alter table public.items add constraint items_kind_check check (kind in ('act','box','cell','ok','wave'));

-- ---- usernames ------------------------------------------------------------
alter table public.members add column if not exists username text unique
  check (username ~ '^[a-z0-9._-]{3,30}$');

-- wrong password attempts, so a username cannot be guessed at forever
create table if not exists public.login_misses (username text not null, at timestamptz not null default now());
alter table public.login_misses enable row level security;
revoke all on public.login_misses from anon, authenticated;

-- gives back the email for a username only when the password is also right
create or replace function public.login_email(p_name text, p_password text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare n text := lower(trim(p_name)); found_email text;
begin
  if not exists (select 1 from public.members where username = n) then return null; end if;
  perform pg_advisory_xact_lock(hashtext(n));
  delete from public.login_misses where at < now() - interval '15 minutes';
  if (select count(*) from public.login_misses where username = n) >= 10 then return null; end if;
  select u.email into found_email from public.members m join auth.users u on lower(u.email) = m.email
    where m.username = n and u.encrypted_password = extensions.crypt(p_password, u.encrypted_password);
  if found_email is null then insert into public.login_misses (username) values (n); end if;
  return found_email;
end $$;

create or replace function public.set_username(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_edit() then raise exception 'not allowed'; end if;
  update public.members set username = nullif(lower(trim(p_name)), '') where email = lower(auth.jwt() ->> 'email');
end $$;

-- who is who in the change history
create or replace function public.member_names() returns table (email text, username text)
language sql stable security definer set search_path = '' as
$$ select email, username from public.members where public.can_edit() $$;

revoke all on function public.set_username(text), public.member_names() from public, anon;
grant execute on function public.set_username(text), public.member_names() to authenticated;
grant execute on function public.login_email(text, text) to anon, authenticated;

-- ---- change history: record new items too, and keep it to editors ----------
create or replace function public.log_new_item() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.history (event, kind, id, value, deleted, replaced_by)
  values (new.event, new.kind, new.id, null, null, new.updated_by);
  return null;
end $$;
drop trigger if exists log_new_item on public.items;
create trigger log_new_item after insert on public.items for each row execute function public.log_new_item();

drop policy if exists "members read history" on public.history;
create policy "members read history" on public.history for select to authenticated using (public.can_edit());

-- ---- show file backups (private storage) -----------------------------------
create table if not exists public.files (
  path text primary key, event text not null, name text not null, note text not null default '',
  size bigint not null default 0, uploaded_at timestamptz not null default now(),
  uploaded_by text not null default (auth.jwt() ->> 'email')
);
alter table public.files enable row level security;
revoke all on public.files from anon, authenticated;
grant select, insert, delete on public.files to authenticated;
drop policy if exists "editors read files" on public.files;
create policy "editors read files" on public.files for select to authenticated using (public.can_edit());
drop policy if exists "editors add files" on public.files;
create policy "editors add files" on public.files for insert to authenticated
  with check (public.can_edit() and uploaded_by = auth.jwt() ->> 'email');
drop policy if exists "admins remove files" on public.files;
create policy "admins remove files" on public.files for delete to authenticated using (public.is_admin());

insert into storage.buckets (id, name, public) values ('showfiles', 'showfiles', false) on conflict (id) do nothing;
drop policy if exists "showfiles read" on storage.objects;
create policy "showfiles read" on storage.objects for select to authenticated
  using (bucket_id = 'showfiles' and public.can_edit());
drop policy if exists "showfiles add" on storage.objects;
create policy "showfiles add" on storage.objects for insert to authenticated
  with check (bucket_id = 'showfiles' and public.can_edit());
drop policy if exists "showfiles remove" on storage.objects;
create policy "showfiles remove" on storage.objects for delete to authenticated
  using (bucket_id = 'showfiles' and public.is_admin());
