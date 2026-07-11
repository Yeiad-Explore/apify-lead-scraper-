# LeadScope — Google Maps Lead Scraper SaaS

Next.js 14 (App Router, TypeScript, Tailwind) frontend for the n8n + Apify + Supabase
lead-scraping pipeline. Dark glassmorphism design system.

## Pages

| Route | Purpose |
|---|---|
| `/` | Dashboard — stat cards (searches, businesses, top category) + recent searches |
| `/search` | Run a new scrape — glowing glass search bar + category selector |
| `/searches` | Full search history, filterable by category, sortable by date |
| `/searches/[id]` | One search's businesses as glass cards + CSV export |
| `/businesses` | Every saved business across all searches — filter, search, sort |

## How it works

- Submitting a search POSTs to `/api/search`, which forwards `{ query, category }`
  to the n8n webhook (`N8N_WEBHOOK_URL`). n8n creates the `searches` row, scrapes
  Google Maps via Apify, inserts `businesses` rows, marks the search `completed`,
  and responds. The route handler then looks up the new search's id (service-role
  key) and the browser redirects to `/searches/[id]`.
- All page reads go straight to Supabase with the anon key — the dashboard never
  waits on n8n.

## Setup

1. `npm install`
2. Copy `.env.local.example` → `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` — Supabase dashboard → Settings → API
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — same page (anon/public key)
   - `SUPABASE_SERVICE_ROLE_KEY` — same page (service_role key, server-only)
   - `N8N_WEBHOOK_URL` — already filled in the example
3. `npm run dev` → http://localhost:3000

## Database (already provisioned in Supabase)

- `searches`: id (uuid pk), query, category, location, status, result_count, created_at
- `businesses`: id (uuid pk), search_id (fk → searches), name, address, phone,
  rating, website, category, created_at
