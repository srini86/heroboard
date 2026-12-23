-- Step 2. Run after you have created your account in the new app.
-- Replace YOUR_EMAIL. It copies your current board into your account.
insert into public.families (user_id, data)
select u.id, h.data
from auth.users u, public.heroboard h
where u.email = lower('YOUR_EMAIL') and h.id = 'state'
on conflict (user_id) do update set data = excluded.data, updated_at = now()
returning user_id;  -- one row back means it worked
