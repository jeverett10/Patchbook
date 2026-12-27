-- Patchbook database setup. Paste into Supabase > SQL Editor and Run (once).
-- Then add yourself: see the last lines.

create table public.members (
  email text primary key check (email = lower(email)),
  is_admin boolean not null default false,
  view_only boolean not null default false
);

create function public.is_member() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where email = lower(auth.jwt() ->> 'email')) $$;

create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where email = lower(auth.jwt() ->> 'email') and is_admin) $$;

create function public.can_edit() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where email = lower(auth.jwt() ->> 'email') and not view_only) $$;

-- the patch itself (read only for engineers, admins import it)
create table public.patch (
  event text not null, key text not null, value jsonb not null,
  primary key (event, key)
);

-- everything engineers edit: special music acts and stage boxes
create table public.items (
  event text not null, kind text not null check (kind in ('act','box','cell','ok','wave')), id text not null,
  pos double precision not null, value jsonb not null, deleted boolean not null default false,
  updated_at timestamptz not null default now(), updated_by text,
  primary key (event, kind, id)
);

-- every earlier version of an item, so a mistake can be undone
create table public.history (
  n bigint generated always as identity primary key,
  event text, kind text, id text, value jsonb, deleted boolean,
  replaced_at timestamptz not null default now(), replaced_by text
);

create function public.stamp_item() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();
  new.updated_by := auth.jwt() ->> 'email';
  if tg_op = 'UPDATE' then
    insert into public.history (event, kind, id, value, deleted, replaced_by)
    values (old.event, old.kind, old.id, old.value, old.deleted, new.updated_by);
  end if;
  return new;
end $$;
create trigger stamp_item before insert or update on public.items
  for each row execute function public.stamp_item();

-- apply only the fields that changed, so two people in one act do not overwrite each other
create function public.change_item(p_event text, p_kind text, p_id text, p_changes jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
declare v jsonb; c jsonb; path text[];
begin
  select value into v from public.items where event = p_event and kind = p_kind and id = p_id for update;
  if not found then raise exception 'item not found or not allowed'; end if;
  for c in select * from jsonb_array_elements(p_changes) loop
    path := array(select jsonb_array_elements_text(c -> 'p'));
    if c ? 'v' then v := jsonb_set(v, path, c -> 'v', true); else v := v #- path; end if;
  end loop;
  update public.items set value = v where event = p_event and kind = p_kind and id = p_id;
end $$;

alter table public.members enable row level security;
alter table public.patch enable row level security;
alter table public.items enable row level security;
alter table public.history enable row level security;

create policy "read own membership" on public.members for select to authenticated
  using (email = lower(auth.jwt() ->> 'email'));
create policy "members read patch" on public.patch for select to authenticated using (public.is_member());
create policy "admins add patch" on public.patch for insert to authenticated with check (public.is_admin());
create policy "admins change patch" on public.patch for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "members read items" on public.items for select to authenticated using (public.is_member());
create policy "members add items" on public.items for insert to authenticated with check (public.can_edit());
create policy "members change items" on public.items for update to authenticated
  using (public.can_edit()) with check (public.can_edit());
create policy "members read history" on public.history for select to authenticated using (public.is_member());

revoke all on public.members, public.patch, public.items, public.history from anon, authenticated;
grant select on public.members, public.history to authenticated;
grant select, insert, update on public.patch, public.items to authenticated;

alter publication supabase_realtime add table public.items;

-- CHANGE THIS to your email (lower case), then it runs with the rest:
insert into public.members (email, is_admin) values ('you@example.com', true);

-- the shared view-only login (also add this user under Authentication; its password is the view-only code)
insert into public.members (email, view_only) values ('viewer@patchbook.local', true);
-- Then run upgrade.sql as well (usernames, change history, show files).
-- and then events.sql (more than one patch).
-- and then roles.sql (Admins and campus users).
