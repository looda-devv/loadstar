# Loadstar

A load shedding & power resilience platform for South African farms and agri-processors:
critical zone registry, outage logging with live duration tracking, backup power asset
management, and per-zone impact/loss tracking — with real login and a shared database per
organization.

Built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Prisma, PostgreSQL, and NextAuth.

## The problem

Load shedding costs South African agriculture real money, and most of that cost is invisible:
cold rooms lose product, incubators and brooders lose chicks, irrigation gets skipped — but
without a log, none of it can be quantified for insurance, for planning generator capacity, or
for arguing the case for solar. Loadstar exists to turn "the power was off again" into a record
with a start time, a duration, and a rand value.

## Features

- **Auth**: Email/password signup and login (NextAuth, hashed passwords with bcrypt). Each
  signup creates a new "Organization"; all users on that org share the same data, scoped by
  `orgId` on every table.
- **Outage logging with a live clock**: Start an outage when the power goes, and a running
  digital-clock duration ticks in real time until you close it out. Only one outage can be open
  at a time per organization, which keeps the log honest.
- **Critical zones**: Define the parts of your operation that need power priority — cold room,
  incubator shed, borehole pump — each with a "safe outage hours" threshold.
- **Zone impact tracking**: For any outage, log which zones exceeded their safe threshold, with
  an estimated rand loss and notes — the record you'd want for an insurance claim. Each zone can
  only be logged once per outage, and the dashboard totals the losses over the last 30 days.
- **Live risk meters**: While an outage is open, each critical zone shows a bar counting down its
  remaining safe window, ranked so the zone closest to breaching sits at the top.
- **Outage history chart**: Hours without power per day over the last 14 days, with outages
  clipped to day boundaries so an overnight outage counts against both days it spanned.
- **Backup power assets**: Track generators, solar, and battery systems with status
  (standby/running/faulty/offline) and a fuel usage/refuel log per generator.
- **CSV reports**: Export the outage log, zone impact log, and power asset register.

## Design

A grid-monitor identity, distinct from the other apps in this series: dark slate background with
a faint blueprint grid, signal-yellow accent (the color of load shedding warning signage), Space
Grotesk for headings, and JetBrains Mono for the live LCD-style duration readout — the signature
element, ticking in real time against unlit "88:88:88" ghost segments on both the dashboard and
the outage detail page while an outage is open.

Alongside it, the second signature element is the **zone burn-down meter**: while an outage is
open, every critical zone gets a live bar counting down its remaining safe window, ranked so the
zone about to breach is at the top. It answers the question the app really exists for — which
zone do I lose next, and how long have I got?

Motion is used to show state changing, not for decoration: stat numbers count up, stage bars rise
in sequence, chart columns grow from the baseline, forms animate open by measured height, and the
live status panel breathes red while the power is out. Every one of those is disabled under
`prefers-reduced-motion: reduce`, which the stylesheet honours globally.

## Local setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create a free Postgres database.** Any of these work well:
   - [Neon](https://neon.tech) (recommended — generous free tier, integrates with Vercel)
   - [Vercel Postgres](https://vercel.com/storage/postgres)
   - [Supabase](https://supabase.com)

   Copy the connection string it gives you.

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Fill in:
   - `DATABASE_URL` — your Postgres connection string
   - `NEXTAUTH_SECRET` — run `openssl rand -base64 32` and paste the output
   - `NEXTAUTH_URL` — `http://localhost:3000` for local dev

4. **Push the schema to your database**

   ```bash
   npx prisma db push
   ```

5. **(Optional) Seed demo data**

   ```bash
   npm run db:seed
   ```

   This creates a demo organization you can log into with `demo@loadstar.app` / `password123`.

6. **Run the dev server**

   ```bash
   npm run dev
   ```

   Visit `http://localhost:3000`.

> Note: `npm install` triggers Prisma's `postinstall` step, which downloads a small query-engine
> binary from Prisma's CDN. This requires normal internet access — it will work on your machine
> and on Vercel's build servers without any extra configuration.

## Deploying to Vercel

1. Push this project to a GitHub repository.
2. In Vercel, click **New Project** and import the repo.
3. Under **Environment Variables**, add all three of these **before your first deploy**:
   - `DATABASE_URL` (same Postgres connection string as above — use the pooled connection
     string if your provider offers one, e.g. Neon's `-pooler` host)
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` — Vercel shows you the project's URL before you deploy
     (`https://<project-name>.vercel.app`); set it to that now. If you add a custom domain
     later, update this and redeploy.

   All three must be present at build time, not just at runtime — NextAuth reads
   `NEXTAUTH_URL` while Next.js is generating pages, so deploying without it causes the build
   itself to fail with `TypeError: Invalid URL`. (This app also sets
   `export const dynamic = "force-dynamic"` in the root layout as a second layer of protection
   against that same failure mode.)
4. Deploy. Vercel will run `npm run build`, which runs `prisma generate` then `next build`.
5. After the first deploy, run `npx prisma db push` once (locally, pointed at the production
   `DATABASE_URL`) to create the tables in your production database — or change the build
   command to `prisma generate && prisma db push && next build` if you want schema changes to
   apply automatically on every deploy.

## Customizing for a client / resale

- **Branding**: colors in `tailwind.config.ts` (`grid`, `mist`, `signal`, `live`, `online`),
  fonts in `app/layout.tsx`, component styles in `app/globals.css`, logo/name in
  `components/Sidebar.tsx`, `app/page.tsx`, and `app/icon.svg`.
- **Load shedding stages**: the stage field (1-8) matches South Africa's Eskom convention but
  is optional and freeform enough to drop entirely for a market without staged outages.
- **Roles/permissions**: `User.role` (`admin`/`operator`) is stored but not yet enforced
  anywhere — add checks in the API routes under `app/api/**` if you want to restrict actions
  like deleting zones to admins only.
- **Billing**: no payment integration is included. Stripe Checkout + a `subscriptionStatus`
  field on `Organization` is the natural next step if you want to charge per company.
- **Extending the data model**: this same shape (critical zones + outage log + backup assets)
  fits any business on an unreliable grid — cold chain logistics, small manufacturing, retail
  refrigeration — not just farms.

## Project structure

```
app/
  api/                  REST endpoints (auth, zones, outages, impacts, assets, reports)
  dashboard/            Protected pages (overview, outages, zones, assets, reports)
  login/, register/     Public auth pages
  page.tsx              Public marketing/landing page
  error.tsx             Root error boundary
  not-found.tsx         404 page
  icon.svg              Favicon
components/
  LiveDuration.tsx      The ticking LCD clock
  ZoneRiskMeter.tsx     Live safe-window burn-down bars, ranked worst-first
  OutageChart.tsx       14-day outage-hours bar chart (hand-rolled SVG, no chart dependency)
  StatCard.tsx          Stat tile with a count-up animation
  StageBars.tsx         Load shedding stage as signal bars
  Sidebar.tsx           Desktop rail + mobile drawer navigation
  landing/              Landing-page-only pieces (live demo panel, scroll reveal)
  ui/                   Toast, ConfirmDialog, Collapse, Skeleton, EmptyState, Icons, ...
lib/
  api.ts                fetch wrappers that surface API errors instead of swallowing them
  utils.ts              Duration math, timezone-safe date-input helpers, CSV
  prisma.ts, auth.ts    Prisma client and NextAuth config
prisma/schema.prisma    Data model
middleware.ts           Protects /dashboard/* routes
```
