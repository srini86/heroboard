# HeroBoard source

Rebuilt from the published bundle. Data format matches the original app, plus `kids[].earned`.

- `npm install`
- `npm run dev:demo`: sample data, no database
- `npm run dev`: the real Supabase data
- `npm test`
- `npm run build`: output in `dist/`. To publish, copy its contents to the repository root.

## Family sign-in setup (in this order)

1. Supabase SQL editor: run `supabase/1-setup.sql`.
2. Supabase Authentication > URL configuration: set the Site URL and a redirect URL to the live app's address.
3. Publish the new build.
4. Create your account in the app, run `supabase/2-move-my-data.sql`, then reload and re-upload profile photos.
5. Run `supabase/3-lock-old-data.sql`.
