-- cufbs.com database. Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to re-run: every statement is idempotent.

-- ---------------------------------------------------------------------------
-- Profiles (one per signed-in member) and the admin check
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 80),
  session text check (char_length(session) <= 20),
  major text check (char_length(major) <= 60),
  bio text check (char_length(bio) <= 400),
  skills text[] not null default '{}',
  avatar_url text,
  facebook_url text check (facebook_url is null or facebook_url ~* '^https://(www\.|m\.)?facebook\.com/'),
  looking_for_team boolean not null default false,
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_approved_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users
    where id = auth.uid() and raw_app_meta_data -> 'cufbs_approved' = 'true'::jsonb
  );
$$;
revoke all on function public.is_approved_member() from public, anon;
grant execute on function public.is_approved_member() to authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_approved_member() and exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- Create a profile row automatically when someone signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for accounts created before the trigger was installed.
insert into public.profiles (id, full_name)
select id, '' from auth.users on conflict (id) do nothing;

-- Members may edit their own profile but never promote themselves.
create or replace function public.protect_profile_role() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.role is distinct from old.role and current_user <> 'postgres' and not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------------
-- Content the panel manages (Supabase Table Editor is the admin screen)
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  season text not null default 'events' check (season in ('recruitment', 'events')),
  recruitment jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  kind text not null check (kind in ('competition', 'workshop', 'session', 'social', 'recruitment')),
  starts_at timestamptz,
  deadline timestamptz,
  venue text,
  summary text not null default '',
  body text not null default '',
  register_url text check (register_url is null or register_url ~* '^https://'),
  cover_image text,
  team_size text,
  concluded boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.panel_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  session text,
  photo text,
  sort_order int not null default 100
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  holder text not null,
  title text not null,
  event text not null,
  "placing" text not null default '',
  points int not null default 0 check (points >= 0),
  year int not null check (year between 2000 and 2100)
);

create table if not exists public.teammate_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  competition text not null check (char_length(competition) between 2 and 120),
  roles_needed text[] not null default '{}',
  note text not null check (char_length(note) between 10 and 500),
  contact text not null check (char_length(contact) between 3 and 120),
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists teammate_posts_open_idx on public.teammate_posts (is_open, created_at desc);
create index if not exists events_published_idx on public.events (published, deadline, starts_at);

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.events enable row level security;
alter table public.panel_members enable row level security;
alter table public.achievements enable row level security;
alter table public.teammate_posts enable row level security;

-- Public read
drop policy if exists "read settings" on public.site_settings;
create policy "read settings" on public.site_settings for select using (true);
drop policy if exists "read events" on public.events;
create policy "read events" on public.events for select using (published or public.is_admin());
drop policy if exists "read panel" on public.panel_members;
create policy "read panel" on public.panel_members for select using (true);
drop policy if exists "read achievements" on public.achievements;
create policy "read achievements" on public.achievements for select using (true);
-- Member records and contact details never use the public read policies.
drop policy if exists "read open posts" on public.teammate_posts;
create policy "read open posts" on public.teammate_posts for select to authenticated
  using ((select public.is_approved_member()) and (is_open or author_id = (select auth.uid()) or (select public.is_admin())));
drop policy if exists "members read profiles" on public.profiles;
create policy "members read profiles" on public.profiles for select to authenticated
  using ((select public.is_approved_member()) and id = (select auth.uid()));

-- Own rows
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update to authenticated
  using ((select public.is_approved_member()) and id = (select auth.uid()))
  with check (id = (select auth.uid()));
drop policy if exists "insert own post" on public.teammate_posts;
create policy "insert own post" on public.teammate_posts for insert to authenticated
  with check ((select public.is_approved_member()) and author_id = (select auth.uid()));
drop policy if exists "update own post" on public.teammate_posts;
create policy "update own post" on public.teammate_posts for update to authenticated
  using ((select public.is_approved_member()) and author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));
drop policy if exists "delete own post" on public.teammate_posts;
create policy "delete own post" on public.teammate_posts for delete to authenticated
  using ((select public.is_approved_member()) and (author_id = (select auth.uid()) or (select public.is_admin())));

-- Admin write on panel-managed content
do $$
declare t text;
begin
  foreach t in array array['site_settings', 'events', 'panel_members', 'achievements'] loop
    execute format('drop policy if exists "admin write %1$s" on public.%1$I', t);
    execute format(
      'create policy "admin write %1$s" on public.%1$I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      t
    );
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Starting content (real facts only)
-- ---------------------------------------------------------------------------
insert into public.site_settings (id, season, recruitment) values (
  1,
  'events',
  jsonb_build_object(
    'title', 'Recruitment 2026',
    'campaign', 'Inception',
    'status', 'closed',
    'opensAt', '2026-11-25T21:46:00+06:00',
    'deadline', '2026-12-01T23:59:00+06:00',
    'formUrl', null,
    'summary', 'Registration closed on 1 December 2026 after a one-day extension. FBS posted the Inception 1.0 recap on 7 December.',
    'steps', jsonb_build_array(
      'Register with the online form before the deadline.',
      'Bring a CV that shows your skills, experience and potential.',
      'Sit the interview with the FBS panel.',
      'Follow FBS for updates after the interview.'
    )
  )
) on conflict (id) do nothing;

insert into public.events (slug, title, kind, deadline, venue, summary, body, register_url, cover_image, concluded)
values
  ('recruitment-2026-inception', 'Recruitment 2026: Inception', 'recruitment', '2026-12-01T23:59:00+06:00',
   'Online registration',
   'Registration closed on 1 December 2026 after a one-day extension. FBS posted the Inception 1.0 recap on 7 December.',
   'The 2026 intake opened on 25 November. FBS extended registration to 11:59 PM Dhaka time on 1 December and announced on 5 December that interview invitations had been emailed to shortlisted applicants.',
   null, null, true),
  ('bizsphere-grand-finale', 'Bizsphere Grand Finale', 'competition', null,
   'Faculty of Business Administration, University of Chittagong',
   'Finalist teams pitched their strategy decks to a judging panel at the FBS desk.',
   'The grand finale of Bizsphere brought finalist teams on stage to present to the judges.',
   null, '/photos/bizsphere-bizsphere-presenter.webp', true)
on conflict (slug) do nothing;

-- Official 2026–27 posters: https://www.facebook.com/media/set/?set=a.122104051881465974&type=3
insert into public.panel_members (name, role, session, photo, sort_order)
select name, role, '2026–27', '/photos/panel/' || slug || '.webp', sort_order
from (values
  ('Shafaat Mahmud', 'President', 'shafaat-mahmud', 0),
  ('Muntasir Ahmed', 'Vice President', 'muntasir-ahmed', 1),
  ('Muntasir Tasin', 'Vice President', 'muntasir-tasin', 2),
  ('Sadman Sakib', 'General Secretary', 'sadman-sakib', 3),
  ('Ayesha Rowshan', 'Joint Secretary', 'ayesha-rowshan', 4),
  ('Touhidul Islam', 'Organizing Secretary', 'touhidul-islam', 5)
) as roster (name, role, slug, sort_order)
where not exists (select 1 from public.panel_members);

-- Make yourself an admin after you sign in once (replace the email):
-- update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'you@example.com');
