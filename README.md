# Dashboard

A personal life-tracking dashboard: habits, goals, achievements, and weekly notes — behind a single password.

Stack: Next.js (App Router) + TypeScript + Tailwind CSS + Turso (libSQL) + Vercel.

## Project structure

```
app/
  (app)/              # authenticated pages, share the nav + quick-add shell
    page.tsx           # dashboard home ("this week" view)
    habits/page.tsx
    goals/page.tsx
    achievements/page.tsx
    layout.tsx          # bottom nav + quick-add button
  api/                  # route handlers used by client components
    habits/, goals/, achievements/, notes/
  login/                # login page + server action
  layout.tsx             # root layout (fonts, globals.css)
components/              # UI building blocks (client components)
lib/
  db.ts                  # Turso client
  session.ts             # password → signed session cookie
  queries/                # data access layer (one file per table)
  types.ts, dates.ts, streak.ts
db/schema.sql             # table definitions
scripts/init-db.ts         # runs schema.sql against your Turso database
proxy.ts                    # Next.js 16's auth gate (formerly "middleware")
```

## 1. Create a free Turso database

1. Install the Turso CLI and sign up (free tier is plenty for a single-user app):
   ```bash
   curl -sSfL https://get.tur.so/install.sh | bash
   turso auth signup
   ```
2. Create a database:
   ```bash
   turso db create dashboard
   ```
3. Grab the connection URL and an auth token:
   ```bash
   turso db show dashboard --url
   turso db tokens create dashboard
   ```

## 2. Set environment variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

```bash
TURSO_DATABASE_URL=libsql://dashboard-yourname.turso.io
TURSO_AUTH_TOKEN=eyJhbGciOi...
APP_PASSWORD=choose-a-strong-password   # gates the entire site
```

## 3. Initialize the database schema

```bash
npm install
npm run db:init
```

This runs `db/schema.sql` against your Turso database, creating tables if they don't already exist. Safe to re-run any time (e.g. after pulling schema changes).

## 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/login` and prompted for `APP_PASSWORD`. After logging in, a signed session cookie keeps you in for 30 days.

## 5. Deploy to Vercel

1. Push this repo to GitHub (or your git host of choice).
2. Import the project in [Vercel](https://vercel.com/new).
3. Add the same three environment variables (`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `APP_PASSWORD`) in the Vercel project settings.
4. Deploy. Vercel's free tier is sufficient for a single-user app.

You only need to run `npm run db:init` once per database — Vercel deployments reuse the same Turso database, they don't need to run it themselves.

## Notes for extending this yourself

- All mutations go through `app/api/*` route handlers, which call functions in `lib/queries/*`. Add new tables by adding to `db/schema.sql`, a matching query module, and route handlers.
- Auth is intentionally minimal: one password, one signed cookie (`lib/session.ts`), checked in `proxy.ts` for every route and again in `lib/api-auth.ts` for defense-in-depth in API routes.
- The habit "streak" and history heatmap (`lib/streak.ts`, `components/HabitHeatmap.tsx`) are computed from `habit_logs` on the fly — there's no separate streak column to keep in sync.
