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
         count(p.id) filter (where p.category = 'laity')::int  as laity_count
  from public.dioceses d
  left join public.people p on p.diocese_id = d.id
  group by d.id;


-- ─── 8. GRANTS: เท่าที่หน้าเว็บใช้ ───
grant usage on schema public to anon, authenticated;
revoke all on public.profiles, public.dioceses, public.diocese_managers, public.people, public.dioceses_public
  from anon, authenticated;

grant select on public.dioceses_public to anon, authenticated;
grant select on public.dioceses, public.people to anon;

grant select                         on public.profiles         to authenticated;
grant update (role, status)          on public.profiles         to authenticated;
grant select, insert, update, delete on public.dioceses         to authenticated;
grant select, insert, delete         on public.diocese_managers to authenticated;
grant select, insert, update, delete on public.people           to authenticated;

grant execute on function public.is_admin()               to anon, authenticated;
grant execute on function public.can_manage(bigint)       to anon, authenticated;
grant execute on function public.username_available(text) to anon, authenticated;


-- ═══════════════════════════════════════════════════════════════
--  ตั้งแอดมินคนแรก: สมัครผ่านหน้าเว็บก่อน แล้วรัน (เปลี่ยน YOUR_USERNAME)
--
--  update public.profiles set role = 'admin', status = 'approved'
--   where lower(username) = lower('YOUR_USERNAME');
-- ═══════════════════════════════════════════════════════════════
