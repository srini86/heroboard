-- Step 3. Run only after the new app is live and you can see your data in it.
-- The old app stops working after this.
alter table public.heroboard enable row level security;
revoke all on public.heroboard from anon, authenticated;
update storage.buckets set public = false where id = 'heroboard-photos';
-- Then in the dashboard, under Storage > Policies, delete any policy on heroboard-photos.
