# 💜 Salary Tracker

A premium personal salary & expense analytics dashboard — Claymorphism + 2D Paper-Cut design with liquid-glass accents.

**Stack:** React 19 · Vite · Tailwind CSS v4 · Supabase · React Query · Framer Motion · Recharts · React Hook Form · Day.js

## Quick start

```bash
npm install
npm run dev
```

Opens at http://localhost:5173. With no Supabase credentials the app runs in **Local Mode** (browser localStorage) and seeds demo data so every chart is alive immediately.

## Connect Supabase (optional)

1. Create a project at [supabase.com](https://supabase.com)
2. Run [supabase-schema.sql](supabase-schema.sql) in the SQL Editor
3. Put your credentials in [.env](.env):

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

4. Restart the dev server — the sidebar badge switches from "Local Mode" to "Supabase · Synced".

## Environment variables

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `VITE_APP_NAME` | App title in sidebar |
| `VITE_USER_NAME` | Default profile name |
| `VITE_DEFAULT_CURRENCY` | INR / USD / EUR / GBP |
| `VITE_DEFAULT_MONTHLY_BUDGET` | Budget alert threshold |

## Pages

- **Dashboard** — salary/expense/balance/savings cards, budget-health gauge, pie, salary-vs-expense line, weekly bars, savings area, top categories, recent expenses, quick insights
- **Salary** — one entry per month with bonus & notes, edit/delete history
- **Expenses** — Personal / Mom / Others categories, search, month & year filters, receipt image, edit/delete with swipe-out animation
- **Analytics** — lifetime stats, growth %, composed lifetime trend, radar, treemap, yearly & monthly comparisons, detailed breakdown
- **Reports** — overview, monthly table, category report, CSV export, print-to-PDF
- **Settings** — dark mode, currency, budget, profile, backup/restore, reset, Supabase status
