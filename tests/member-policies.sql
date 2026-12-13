-- Run only on a disposable PostgreSQL database as postgres, from the project root.
\set ON_ERROR_STOP on
begin;
create role anon;
create role authenticated;
create schema auth;
create table auth.users (id uuid primary key, raw_app_meta_data jsonb, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('test.uid', true), '')::uuid;
$$;
grant usage on schema auth to anon, authenticated;
\ir ../supabase/schema.sql
\ir ../supabase/schema.sql
grant select, insert, update, delete on all tables in schema public to anon, authenticated;

insert into auth.users (id, raw_app_meta_data) values
  ('00000000-0000-4000-8000-000000000001', '{"cufbs_approved":true}'),
  ('00000000-0000-4000-8000-000000000002', '{"cufbs_approved":true}'),
  ('00000000-0000-4000-8000-000000000003', '{"cufbs_approved":"true"}');
insert into public.teammate_posts (author_id, competition, note, contact, is_open) values
  ('00000000-0000-4000-8000-000000000002', 'Fixture open', 'Open test post.', 'Fixture only', true),
  ('00000000-0000-4000-8000-000000000002', 'Fixture closed', 'Closed test post.', 'Fixture only', false);

set local role anon;
do $$ begin
  assert (select count(*) from public.teammate_posts) = 0, 'anonymous teammate data';
  assert (select count(*) from public.profiles) = 0, 'anonymous profiles';
  assert (select count(*) from public.events) > 0, 'public events still readable';
end $$;

set local role authenticated;
set local test.uid = '00000000-0000-4000-8000-000000000003';
do $$ begin
  assert not public.is_approved_member(), 'unapproved account';
  assert (select count(*) from public.teammate_posts) = 0, 'unapproved teammate data';
  assert (select count(*) from public.profiles) = 0, 'unapproved profiles';
end $$;

set local test.uid = '00000000-0000-4000-8000-000000000001';
do $$ begin
  assert public.is_approved_member(), 'approved account';
  assert (select count(*) from public.profiles) = 1, 'owner profile only';
  assert (select count(*) from public.teammate_posts) = 1, 'other members open posts only';
  update public.teammate_posts set is_open = false;
  assert not found, 'only author can close a post';
  insert into public.teammate_posts (author_id, competition, note, contact)
  values (auth.uid(), 'Fixture own', 'Own fixture post.', 'Fixture only');
  update public.teammate_posts set is_open = false where author_id = auth.uid();
  assert found, 'author can close a post';
  assert (select count(*) from public.teammate_posts where not is_open) = 1, 'owner can read own closed post';
  update public.profiles set role = 'admin' where id = auth.uid();
  assert not public.is_admin(), 'member cannot self-promote';
end $$;

reset role;
update auth.users set raw_app_meta_data = '{}' where id = '00000000-0000-4000-8000-000000000001';
set local role authenticated;
do $$ begin
  assert not public.is_approved_member(), 'revocation takes effect without a new session';
  assert (select count(*) from public.teammate_posts) = 0, 'revoked member has no post access';
end $$;
rollback;
