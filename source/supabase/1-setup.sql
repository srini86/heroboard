-- Step 1. Safe to run now: the current live app is not affected. Safe to re-run.
create table if not exists public.families (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.families enable row level security;
revoke all on public.families from anon;
grant select, insert, update on public.families to authenticated;

drop policy if exists "family reads own board" on public.families;
create policy "family reads own board" on public.families for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "family creates own board" on public.families;
create policy "family creates own board" on public.families for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "family updates own board" on public.families;
create policy "family updates own board" on public.families for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public) values ('family-photos', 'family-photos', false)
  on conflict (id) do update set public = false;
drop policy if exists "family photos" on storage.objects;
create policy "family photos" on storage.objects for all to authenticated
  using (bucket_id = 'family-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'family-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
