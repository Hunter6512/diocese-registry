-- ═══════════════════════════════════════════════════════════════
--  Diocesan Registry — Supabase schema
--  วิธีใช้: Supabase Dashboard → SQL Editor → วางทั้งไฟล์ → Run   (รันซ้ำได้)
-- ═══════════════════════════════════════════════════════════════

-- ─── 1. PROFILES: บัญชีผู้ดูแลสังฆมณฑลและแอดมินกลาง ───
create table if not exists public.profiles (
  id                uuid primary key references auth.users (id) on delete cascade,
  username          text not null,
  discord           text,
  requested_diocese text,
  role              text not null default 'manager' check (role in ('admin', 'manager')),
  status            text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at        timestamptz not null default now()
);
-- true หลังแอดมินรีเซ็ตรหัสให้: เว็บจะพาไปตั้งรหัสใหม่ก่อน
alter table public.profiles add column if not exists must_change_password boolean not null default false;

create unique index if not exists profiles_username_lower_idx on public.profiles (lower(username));

-- สมัครใหม่ = manager/pending เสมอ ไม่ว่า browser จะส่งอะไรมา
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, discord, requested_diocese)
  values (new.id,
          coalesce(nullif(trim(new.raw_user_meta_data ->> 'username'), ''), split_part(new.email, '@', 1)),
          left(nullif(trim(new.raw_user_meta_data ->> 'discord'), ''), 100),
          left(nullif(trim(new.raw_user_meta_data ->> 'requested_diocese'), ''), 200));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ─── 2. DIOCESES: แอดมินเพิ่มได้ไม่จำกัด (kind = 'seminary' คือสามเณราลัยส่วนกลาง ใช้ร่วมกันทุกสังฆมณฑล) ───
create table if not exists public.dioceses (
  id         bigint generated always as identity primary key,
  name       text not null check (name = trim(name) and char_length(name) between 1 and 200),
  country    text not null check (country = trim(country) and char_length(country) between 1 and 100),
  continent  text not null check (continent in ('Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America')),
  kind       text not null default 'diocese' check (kind in ('diocese', 'seminary')),
  name_key   text generated always as (lower(name)) stored,
  created_at timestamptz not null default now(),
  constraint dioceses_name_key_unique unique (name_key)
);


alter table public.dioceses add column if not exists crest_url text;


-- ─── 3. DIOCESE_MANAGERS: ใครดูแลที่ไหน (1 คนดูแลหลายที่ และ 1 ที่มีหลายคนได้) ───
create table if not exists public.diocese_managers (
  user_id    uuid   not null references public.profiles (id) on delete cascade,
  diocese_id bigint not null references public.dioceses (id) on delete cascade,
  primary key (user_id, diocese_id)
);
create index if not exists diocese_managers_diocese_idx on public.diocese_managers (diocese_id);


-- ─── 4. PEOPLE: รายชื่อในแต่ละสังฆมณฑล ───
create table if not exists public.people (
  id              bigint generated always as identity primary key,
  diocese_id      bigint not null references public.dioceses (id) on delete cascade,
  category        text not null check (category in ('clergy', 'laity')),
  roblox_username text not null check (roblox_username ~ '^[A-Za-z0-9_]{3,20}$'),
  display_name    text check (char_length(display_name) <= 100),
  position        text not null check (char_length(position) between 1 and 100),
  parish          text check (char_length(parish) <= 200),
  roblox_key      text generated always as (lower(roblox_username)) stored,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint people_unique_in_diocese unique (diocese_id, roblox_key)
);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists people_touch_updated on public.people;
create trigger people_touch_updated
  before update on public.people
  for each row execute function public.touch_updated_at();


-- ─── 5. ฟังก์ชันตรวจสิทธิ์ ───
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and role = 'admin' and status = 'approved');
$$;

create or replace function public.can_manage(p_diocese bigint)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1
    from public.diocese_managers m
    join public.profiles p on p.id = m.user_id
    where m.user_id = auth.uid() and m.diocese_id = p_diocese and p.status = 'approved');
$$;

create or replace function public.username_available(p_username text)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select not exists (select 1 from public.profiles where lower(username) = lower(trim(p_username)));
$$;


-- ─── 6. ROW LEVEL SECURITY ───
alter table public.profiles         enable row level security;
alter table public.dioceses         enable row level security;
alter table public.diocese_managers enable row level security;
alter table public.people           enable row level security;

drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles: admin update" on public.profiles;
create policy "profiles: admin update" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "dioceses: everyone reads" on public.dioceses;
create policy "dioceses: everyone reads" on public.dioceses
  for select to anon, authenticated using (true);

drop policy if exists "dioceses: admin insert" on public.dioceses;
create policy "dioceses: admin insert" on public.dioceses
  for insert to authenticated with check (public.is_admin());

drop policy if exists "dioceses: admin update" on public.dioceses;
create policy "dioceses: admin update" on public.dioceses
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "dioceses: admin delete" on public.dioceses;
create policy "dioceses: admin delete" on public.dioceses
  for delete to authenticated using (public.is_admin());

drop policy if exists "managers: read own or admin" on public.diocese_managers;
create policy "managers: read own or admin" on public.diocese_managers
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists "managers: admin insert" on public.diocese_managers;
create policy "managers: admin insert" on public.diocese_managers
  for insert to authenticated with check (public.is_admin());

drop policy if exists "managers: admin delete" on public.diocese_managers;
create policy "managers: admin delete" on public.diocese_managers
  for delete to authenticated using (public.is_admin());

-- คนทั่วไปเห็นเฉพาะพระสงฆ์; รายชื่อสมาชิกทั่วไปเห็นเฉพาะผู้ดูแลที่นั้นกับแอดมิน
drop policy if exists "people: clergy are public" on public.people;
create policy "people: clergy are public" on public.people
  for select to anon, authenticated using (category = 'clergy');

drop policy if exists "people: managers read all" on public.people;
create policy "people: managers read all" on public.people
  for select to authenticated using (public.can_manage(diocese_id));

drop policy if exists "people: managers insert" on public.people;
create policy "people: managers insert" on public.people
  for insert to authenticated with check (public.can_manage(diocese_id));

drop policy if exists "people: managers update" on public.people;
create policy "people: managers update" on public.people
  for update to authenticated using (public.can_manage(diocese_id)) with check (public.can_manage(diocese_id));

drop policy if exists "people: managers delete" on public.people;
create policy "people: managers delete" on public.people
  for delete to authenticated using (public.can_manage(diocese_id));


-- ─── 7. VIEW สาธารณะ: สังฆมณฑล + จำนวนคน (นับสมาชิกได้โดยไม่เปิดเผยชื่อ) ───
-- ตั้งใจให้รันด้วยสิทธิ์เจ้าของ; Supabase linter จะเตือน "security definer view"
create or replace view public.dioceses_public as
  select d.id, d.name, d.country, d.continent, d.kind,
         count(p.id) filter (where p.category = 'clergy')::int as clergy_count,
         count(p.id) filter (where p.category = 'laity')::int  as laity_count,
         d.crest_url   -- คอลัมน์ใหม่ต้องต่อท้ายเสมอ (create or replace view สลับลำดับไม่ได้)
  from public.dioceses d
  left join public.people p on p.diocese_id = d.id
  group by d.id;


-- ─── 8. HISTORY: ใครแก้อะไรเมื่อไร (เขียนโดย trigger เท่านั้น ไม่มีใครแก้/ลบผ่านเว็บได้) ───
-- ไม่ผูก foreign key เพื่อให้ประวัติยังอยู่หลังลบสังฆมณฑลหรือบัญชี
create table if not exists public.history (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  actor_id     uuid,
  actor_name   text not null,
  action       text not null,
  diocese_id   bigint,
  diocese_name text,
  subject      text,
  details      jsonb not null default '{}'
);
create index if not exists history_diocese_idx on public.history (diocese_id, id desc);

alter table public.history enable row level security;
drop policy if exists "history: admin or manager of the diocese" on public.history;
create policy "history: admin or manager of the diocese" on public.history
  for select to authenticated
  using (public.is_admin() or (diocese_id is not null and public.can_manage(diocese_id)));

create or replace function public.log_event(p_action text, p_diocese bigint, p_diocese_name text, p_subject text, p_details jsonb)
returns void
language sql security definer
set search_path = ''
as $$
  insert into public.history (actor_id, actor_name, action, diocese_id, diocese_name, subject, details)
  values (auth.uid(),
          coalesce((select username from public.profiles where id = auth.uid()), 'SQL Editor'),
          p_action, p_diocese, p_diocese_name, p_subject, coalesce(p_details, '{}'));
$$;
revoke execute on function public.log_event(text, bigint, text, text, jsonb) from public, anon, authenticated;

-- {"position": ["Priest", "Bishop"]} เฉพาะช่องที่เปลี่ยน
create or replace function public.changed_fields(p_old jsonb, p_new jsonb, p_fields text[])
returns jsonb
language sql immutable
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(f, jsonb_build_array(p_old -> f, p_new -> f)), '{}')
  from unnest(p_fields) f where p_old -> f is distinct from p_new -> f;
$$;

-- เพิ่มคน: 1 คำสั่ง = 1 บรรทัดต่อสังฆมณฑล (นำเข้า Excel 500 คนไม่กลายเป็น 500 บรรทัด)
create or replace function public.history_people_insert()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare r record;
begin
  for r in
    select n.diocese_id, d.name, count(*) as n, min(n.roblox_username) as one, min(n.position) as pos,
           (array_agg(n.roblox_username order by n.id))[1:5] as names
    from new_rows n join public.dioceses d on d.id = n.diocese_id
    group by n.diocese_id, d.name
  loop
    if r.n = 1 then
      perform public.log_event('person_added', r.diocese_id, r.name, r.one, jsonb_build_object('position', r.pos));
    else
      perform public.log_event('people_added', r.diocese_id, r.name, null, jsonb_build_object('count', r.n, 'names', r.names));
    end if;
  end loop;
  return null;
end;
$$;
drop trigger if exists history_people_insert on public.people;
create trigger history_people_insert
  after insert on public.people
  referencing new table as new_rows
  for each statement execute function public.history_people_insert();

create or replace function public.history_people_change()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  dname text;
  diff  jsonb;
begin
  select name into dname from public.dioceses where id = old.diocese_id;
  if dname is null then return null; end if;   -- ลบทั้งสังฆมณฑล: บันทึกเป็น diocese_deleted บรรทัดเดียว
  if tg_op = 'DELETE' then
    perform public.log_event('person_removed', old.diocese_id, dname, old.roblox_username,
      jsonb_strip_nulls(jsonb_build_object('position', old.position, 'display_name', old.display_name, 'parish', old.parish)));
  else
    diff := public.changed_fields(to_jsonb(old), to_jsonb(new), array['roblox_username', 'display_name', 'position', 'parish', 'category']);
    if diff <> '{}' then
      perform public.log_event('person_changed', new.diocese_id, dname, new.roblox_username, diff);
    end if;
  end if;
  return null;
end;
$$;
drop trigger if exists history_people_change on public.people;
create trigger history_people_change
  after update or delete on public.people
  for each row execute function public.history_people_change();

create or replace function public.history_dioceses()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare diff jsonb;
begin
  if tg_op = 'INSERT' then
    perform public.log_event('diocese_added', new.id, new.name, null, null);
  elsif tg_op = 'DELETE' then
    perform public.log_event('diocese_deleted', old.id, old.name, null,
      jsonb_build_object('count', (select count(*) from public.people where diocese_id = old.id)));
    return old;
  else
    if old.crest_url is distinct from new.crest_url then
      perform public.log_event(case when new.crest_url is null then 'crest_removed' else 'crest_changed' end, new.id, new.name, null, null);
    end if;
    diff := public.changed_fields(to_jsonb(old), to_jsonb(new), array['name', 'country', 'continent', 'kind']);
    if diff <> '{}' then
      perform public.log_event('diocese_changed', new.id, new.name, null, diff);
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists history_dioceses on public.dioceses;
create trigger history_dioceses
  after insert or update on public.dioceses
  for each row execute function public.history_dioceses();
drop trigger if exists history_dioceses_delete on public.dioceses;
create trigger history_dioceses_delete   -- before: ต้องนับคนก่อนถูกลบตาม
  before delete on public.dioceses
  for each row execute function public.history_dioceses();

create or replace function public.history_managers()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  m     public.diocese_managers;
  dname text;
  uname text;
begin
  if tg_op = 'INSERT' then m := new; else m := old; end if;
  select name into dname from public.dioceses where id = m.diocese_id;
  select username into uname from public.profiles where id = m.user_id;
  if dname is not null and uname is not null then
    perform public.log_event(case when tg_op = 'INSERT' then 'manager_assigned' else 'manager_unassigned' end, m.diocese_id, dname, uname, null);
  end if;
  return null;
end;
$$;
drop trigger if exists history_managers on public.diocese_managers;
create trigger history_managers
  after insert or delete on public.diocese_managers
  for each row execute function public.history_managers();

create or replace function public.history_profiles()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if old.role <> new.role then
    perform public.log_event(case when new.role = 'admin' then 'admin_added' else 'admin_removed' end, null, null, new.username, null);
  end if;
  if old.status <> new.status and new.status <> 'pending' then
    perform public.log_event(case when new.status = 'approved' then 'account_approved' else 'account_declined' end, null, null, new.username, null);
  end if;
  return null;
end;
$$;
drop trigger if exists history_profiles on public.profiles;
create trigger history_profiles
  after update on public.profiles
  for each row execute function public.history_profiles();


-- ─── 9. ตราประจำสังฆมณฑล (bucket crests, โฟลเดอร์ <diocese_id>/) ───
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('crests', 'crests', true, 1048576, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ชื่อไฟล์ "12/abc.webp" → ผู้ดูแลสังฆมณฑล 12 เท่านั้น (ชื่อโฟลเดอร์ที่ไม่ใช่ตัวเลข = ไม่อนุญาต)
create or replace function public.can_manage_crest(p_name text)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select case when p_name ~ '^[0-9]{1,15}/[A-Za-z0-9._-]+$'
              then public.can_manage(split_part(p_name, '/', 1)::bigint) else false end;
$$;

drop policy if exists "crests: managers upload" on storage.objects;
create policy "crests: managers upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'crests' and public.can_manage_crest(name));
drop policy if exists "crests: managers read" on storage.objects;
create policy "crests: managers read" on storage.objects
  for select to authenticated using (bucket_id = 'crests' and public.can_manage_crest(name));
drop policy if exists "crests: managers delete" on storage.objects;
create policy "crests: managers delete" on storage.objects
  for delete to authenticated using (bucket_id = 'crests' and public.can_manage_crest(name));

-- ผู้ดูแลแก้ตาราง dioceses ไม่ได้ จึงเปลี่ยนตราผ่านฟังก์ชันนี้; p_url = null คือเอาตราออก
create or replace function public.set_crest(p_diocese bigint, p_url text)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if not public.can_manage(p_diocese) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_url is not null and p_url !~ ('^https://[a-z0-9]+[.]supabase[.]co/storage/v1/object/public/crests/'
                                     || p_diocese::text || '/[A-Za-z0-9._-]+$') then
    raise exception 'invalid crest url';
  end if;
  update public.dioceses set crest_url = p_url where id = p_diocese;
end;
$$;


-- ─── 10. รหัสผ่าน ───
create extension if not exists pgcrypto with schema extensions;

-- แอดมินรีเซ็ตให้ผู้ดูแล: คืนรหัสชั่วคราวครั้งเดียว (ไม่เก็บไว้ที่ไหน) และออกจากระบบทุกเครื่อง
-- รีเซ็ตแอดมินด้วยกันไม่ได้ กันการยึดบัญชี: ต้องถอดจากแอดมินก่อน ซึ่งจะขึ้นในประวัติ
create or replace function public.reset_password(p_user uuid)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  target public.profiles;
  temp   text;
begin
  if not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  select * into target from public.profiles where id = p_user;
  if target.id is null or target.role = 'admin' then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  temp := encode(extensions.gen_random_bytes(8), 'hex');   -- 64 บิต
  update auth.users
     set encrypted_password = extensions.crypt(temp, extensions.gen_salt('bf', 10)), updated_at = now()
   where id = p_user;
  delete from auth.sessions where user_id = p_user;
  update public.profiles set must_change_password = true where id = p_user;
  perform public.log_event('password_reset', null, null, target.username, null);
  return temp;
end;
$$;

-- หน้า account เรียกหลังเปลี่ยนรหัสสำเร็จ
create or replace function public.password_changed()
returns void
language sql security definer
set search_path = ''
as $$
  update public.profiles set must_change_password = false where id = auth.uid();
$$;

revoke execute on function public.reset_password(uuid), public.password_changed(), public.set_crest(bigint, text)
  from public, anon;
grant execute on function public.reset_password(uuid), public.password_changed(), public.set_crest(bigint, text)
  to authenticated;


-- ─── 11. GRANTS: เท่าที่หน้าเว็บใช้ ───
grant usage on schema public to anon, authenticated;
revoke all on public.profiles, public.dioceses, public.diocese_managers, public.people, public.dioceses_public, public.history
  from anon, authenticated;

grant select on public.dioceses_public to anon, authenticated;
grant select on public.dioceses, public.people to anon;

grant select                         on public.profiles         to authenticated;
grant update (role, status)          on public.profiles         to authenticated;
grant select, delete                 on public.dioceses         to authenticated;
grant insert (name, country, continent, kind), update (name, country, continent, kind) on public.dioceses to authenticated;
grant select                         on public.history          to authenticated;
grant select, insert, delete         on public.diocese_managers to authenticated;
grant select, insert, update, delete on public.people           to authenticated;

grant execute on function public.is_admin()               to anon, authenticated;
grant execute on function public.can_manage(bigint)       to anon, authenticated;
grant execute on function public.username_available(text) to anon, authenticated;

-- ผลที่ต้องเห็นหลังรัน: ทุกช่องเป็น true
select has_table_privilege('auth.users', 'UPDATE')     as can_reset_password,
       has_table_privilege('auth.sessions', 'DELETE')  as can_sign_out_users,
       exists (select 1 from storage.buckets where id = 'crests') as crests_ready,
       to_regclass('public.history') is not null       as history_ready;


-- ═══════════════════════════════════════════════════════════════
--  ตั้งแอดมินคนแรก: สมัครผ่านหน้าเว็บก่อน แล้วรัน (เปลี่ยน YOUR_USERNAME)
--
--  update public.profiles set role = 'admin', status = 'approved'
--   where lower(username) = lower('YOUR_USERNAME');
-- ═══════════════════════════════════════════════════════════════
