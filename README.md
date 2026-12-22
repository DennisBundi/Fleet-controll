# Fleet Control

Fleet management for a Kenyan logistics company: owner dashboard, driver app, fuel check, added-miles flags, incident reports with photo, time and GPS proof.

Built by Dennis Bundi Kimathi, TechsCrafts.

## Two modes, one codebase

| Mode | Setting | Data |
| --- | --- | --- |
| Demo (default) | `NEXT_PUBLIC_DATA_SOURCE=mock` | 19 sample trucks and drivers. Anything a visitor adds stays in their own browser. |
| Live | `NEXT_PUBLIC_DATA_SOURCE=supabase` | The client's own Supabase project. Real logins, real photos. |

Every screen talks to one `Store` interface (`lib/types.ts`). The demo store is `lib/data/mock-store.ts`, the live one is `lib/data/supabase.ts`. Screens do not change when you switch.

## Run it locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Sign in as the owner or as a driver (the demo needs no password).

## Put the demo online (Vercel)

1. Push this folder to GitHub (repo `DennisBundi/Logisticsfleet-`).
2. At vercel.com/new import the repo. Framework: Next.js. No settings needed.
3. Add the environment variable `NEXT_PUBLIC_DATA_SOURCE` = `mock`.
4. Deploy. Send the link to the client. Optional: add a custom domain such as `fleet.techscrafts.com`.

Before sending: edit `lib/config.ts` (client company name, fixed KSh price). The price stays hidden while `quoteKsh` is empty.

## Go live for the client

1. Client creates a Supabase project and a Vercel account in their own name.
2. In Supabase, open the SQL editor and run `supabase/schema.sql`.
3. In Supabase Auth, create the owner user. Insert a row in `profiles` with `role = 'owner'`.
4. Load trucks and drivers (CSV import in the Supabase table editor). Create a driver login for each driver and set `drivers.user_id`.
5. In Vercel, set:
   - `NEXT_PUBLIC_DATA_SOURCE` = `supabase`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Redeploy. Test with two or three trucks before rolling out to all 19.

## Known gaps before real use

- `lib/data/supabase.ts` has not been run against a live Supabase project. Test every screen with real data first.
- Odometer previous reading is taken from the truck's last known odometer. Check this against real trips.
- Off-route kilometres and the live map need GPS tracking while the driver app is open. The demo shows sample values.
- WhatsApp alerts are not built into the demo. They need a Meta WhatsApp Business account (client pays Meta's fees) and a small server function.
- The two hero photos are stock images. Replace them with the client's own trucks or licensed photos (`public/images`).
- Fuel check threshold and the "normal km/L" per truck should be calibrated from the first weeks of real data.

## Fuel check

```
km       = odometer now - odometer at last fill-up
expected = km / the truck's normal km per litre
extra    = litres bought - expected
flagged  = extra / expected > threshold (default 10%)
```
