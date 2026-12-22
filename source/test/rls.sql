\set ON_ERROR_STOP on
-- Minimal stand-ins for what Supabase provides.
create role anon; create role authenticated;
create schema auth; create schema storage;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create table storage.buckets (id text primary key, name text, public boolean);
create table storage.objects (bucket_id text, name text);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql as $$ select string_to_array(name, '/') $$;
grant usage on schema auth, storage, public to anon, authenticated;
grant all on storage.objects to anon, authenticated;
create table public.heroboard (id text primary key, data jsonb, updated_at timestamptz);
grant all on public.heroboard to anon, authenticated;
insert into public.heroboard values ('state', '{"kids":["mine"]}', now());
insert into auth.users values ('00000000-0000-0000-0000-00000000000a','a@x.test'), ('00000000-0000-0000-0000-00000000000b','b@x.test');
\i supabase/1-setup.sql
\i supabase/1-setup.sql
\! sed s/YOUR_EMAIL/a@x.test/ supabase/2-move-my-data.sql > /tmp/heroboard-move.sql
\i /tmp/heroboard-move.sql
\i supabase/3-lock-old-data.sql

create function pg_temp.denied(q text) returns void language plpgsql as $$
begin execute q; raise exception 'ALLOWED: %', q; exception when insufficient_privilege then null; end $$;

set role authenticated;
set test.uid = '00000000-0000-0000-0000-00000000000b';
do $$ declare n int; begin
  select count(*) into n from public.families; assert n = 0, 'B can see A';
  update public.families set data = '{}'; get diagnostics n = row_count; assert n = 0, 'B changed A';
end $$;
select pg_temp.denied($q$insert into public.families values ('00000000-0000-0000-0000-00000000000a','{}')$q$);
select pg_temp.denied($q$insert into storage.objects values ('family-photos','00000000-0000-0000-0000-00000000000a/x.png')$q$);
select pg_temp.denied('select * from public.heroboard');
insert into storage.objects values ('family-photos','00000000-0000-0000-0000-00000000000b/x.png');
set test.uid = '00000000-0000-0000-0000-00000000000a';
do $$ declare n int; begin
  select count(*) into n from public.families; assert n = 1, 'A cannot see own';
  select count(*) into n from storage.objects; assert n = 0, 'A sees B photos';
end $$;
set role anon;
select pg_temp.denied('select * from public.families');
select pg_temp.denied('select * from public.heroboard');
\echo RLS OK
