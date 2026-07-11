# Full App Plan: Google Maps Lead Scraper SaaS (for Claude Code)

This replaces the single-page plan. Scope: a real multi-page app with persistent storage, categorized data, and a dashboard. Hand this whole document to Claude Code as the build prompt.

---

## 0. What changed vs. the single-page version



every search's results get **saved** to a database, **categorized**, and are browsable/filterable from a **dashboard** — not just the moment you search. This means n8n needs one more step (write to database), and the frontend needs several pages instead of one.

---

## 1. Architecture

```
[Next.js App]  ---(POST search request)--->  [n8n Webhook]
     |                                              |
     |                                     [Apify: scrape Google Maps]
     |                                              |
     |                                     [Save results to Supabase,
     |                                      tagged with category + search query]
     |                                              |
     |  <--(saved confirmation)--------- [n8n responds]
     |
     |---(reads/filters/queries)---> [Supabase directly, via Next.js API routes]
```

Key shift: the **dashboard doesn't wait on n8n** to show data. n8n's job is "go scrape and save." The dashboard's job is "show me what's been saved" — those are separate concerns now, which is what makes this feel like a real product instead of a demo.

- **Database:** Supabase (Postgres + instant REST API + generous free tier — the least-friction choice for someone new to this)
- **Frontend/backend:** Next.js 14+ (App Router, TypeScript), Route Handlers for anything that needs to stay server-side (writing, calling n8n)
- **Automation:** n8n (unchanged trigger, one new step added — see Section 3)

---

## 2. Database schema (Supabase)

**Table: `searches`** — one row per search run
| column | type | notes |
|---|---|---|
| id | uuid, pk | |
| query | text | the raw search string, e.g. "coffee shops in Dhaka" |
| category | text | derived/assigned category, e.g. "Food & Beverage" (see categorization below) |
| location | text | extracted city/area if detectable, else null |
| status | text | `pending` / `completed` / `failed` |
| result_count | int | filled in once done |
| created_at | timestamptz | default now() |

**Table: `businesses`** — one row per scraped business, linked to a search
| column | type | notes |
|---|---|---|
| id | uuid, pk | |
| search_id | uuid, fk → searches.id | |
| name | text | |
| address | text | |
| phone | text | |
| rating | numeric | |
| website | text | |
| category | text | inherited from the parent search, or can be re-tagged individually later |
| created_at | timestamptz | default now() |

**Why split into two tables** instead of one flat list: it lets the dashboard show "searches run" as its own browsable history (with counts, dates, categories) *and* drill into each search's businesses — which is what a real dashboard needs, versus one giant undifferentiated table of rows.

### Categorization approach
Keep it simple for v1: **category = a short label the user optionally picks (or types) when they submit a search** — e.g. a dropdown with "Food & Beverage," "Health & Wellness," "Retail," "Professional Services," "Other," or free text. Don't try to auto-classify by AI yet; that's a real v2 feature (see end of doc), and hand-picked categories are more reliable for someone just getting started.

---

## 3. n8n workflow — already done and tested ✅

The n8n workflow now runs the full flow and is confirmed working end-to-end:

```
Search Request (webhook)
  → Create Search Record (Supabase: insert into `searches`, status 'pending')
  → Apify Scrape Google Maps
  → Format Item (per business, tagged with search_id)
  → Insert Business Row (Supabase: insert into `businesses`)
  → Aggregate All Results
  → Update Search Record (Supabase: mark 'completed', set result_count)
  → Respond With Results
```

Webhook URL: `https://aurokits.app.n8n.cloud/webhook/scrape-maps` (POST, body `{ "query": "...", "category": "..." }`, category optional).

The frontend doesn't need to know or care about any of this internal detail — it just POSTs to that webhook URL and, separately, reads from Supabase directly for everything else (dashboard, history, browsing).

---

## 4. Pages (Next.js App Router)

### `/` — Dashboard (home)
The landing page after opening the app. Shows:
- Summary stats row: total searches run, total businesses saved, most-used category (glass stat cards)
- Recent searches list (last 5–10), each showing query, category, result count, date, status — clicking one goes to its detail page
- A prominent "New Search" button/entry point (opens the search flow, not necessarily its own full page — could be a modal or a dedicated `/search` route, your call, but keep it one click away)

### `/search` — Run a new search
- The glass search bar UI from the earlier design plan, plus a category selector (dropdown + "custom" text option)
- Submits to a Route Handler that triggers the n8n webhook, then redirects to that search's detail page once n8n responds (or shows a "processing" state if you later move to async — see Section 6)

### `/searches` — All searches (browsable history)
- Table/list of every search ever run: query, category, location, result count, date, status
- Filterable by category and sortable by date
- Each row links to its detail page

### `/searches/[id]` — Single search detail
- Shows the query, category, date, and the full list of businesses scraped in that run (glass cards, same as before: name, address, phone, rating, website)
- Export button (CSV) for that search's results

### `/businesses` — All businesses (cross-search view)
- Every business ever saved, across all searches, in one filterable/searchable table
- Filter by category, search by name, sort by rating
- This is the "categorically browse everything" view — useful once you've run many searches and want to look at all "Food & Beverage" leads together, regardless of which search brought them in

---

## 5. Design direction (carries over from the single-page plan)

Same glassmorphism system as before — dark base, frosted glass panels, Space Grotesk + Inter + JetBrains Mono, soft blue/violet accent gradient. Now applied across multiple pages instead of one:
- **Dashboard stat cards** are glass panels with large numbers (mono face) and small labels
- **Sidebar or top nav** (persistent across all pages) — also glass, fixed, with sections: Dashboard, New Search, All Searches, All Businesses
- Keep the signature "glowing glass search bar" concept for the `/search` page specifically — that stays the one bold moment; dashboard/table pages should stay calmer and more data-dense, which is a natural place to lean on the mono face and tighter spacing for contrast against the search page's spacious feel

---

## 6. Handling the async nature of scraping (important)

Apify scraping takes 10–60+ seconds. With storage now in the picture, you have a better option than making the user's browser tab wait the whole time:

**Recommended for this phase (still simple):** keep it synchronous for now — user submits, page shows a loading state, n8n does the full round trip (scrape + save + respond), then redirects to the results. This matches what you already have working. Good enough until you're running longer/bigger searches.

**v2 option (skip for now):** make search submission instant — n8n saves a `pending` row and returns immediately, Apify runs async, a separate n8n step updates the row to `completed` when done. The dashboard would then poll or use Supabase's realtime subscriptions to update live. This is the "proper SaaS" version but adds real complexity — worth doing once you've validated the simple version works and you're actually using it.

---

## 7. Give Claude Code this as the actual build instruction

> Build a Next.js 14 App Router SaaS app in TypeScript with Tailwind. Pages: `/` (dashboard with stat cards and recent searches), `/search` (new search form with query + category selector), `/searches` (filterable table of all searches), `/searches/[id]` (detail view with business list + CSV export), `/businesses` (cross-search filterable/searchable table of all businesses). Use Supabase as the database (`searches` and `businesses` tables — schema provided) via `@supabase/supabase-js`, with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` env vars for reads, and a server-only `SUPABASE_SERVICE_ROLE_KEY` for the search-submission Route Handler that also calls `N8N_WEBHOOK_URL`. Apply a dark glassmorphism design system: deep navy background (#0B0F19), frosted glass panels (backdrop-blur, rgba white 6% fill, 14% border), Space Grotesk for headlines, Inter for body, JetBrains Mono for data/numbers, soft blue-to-violet accent gradient (#7C9EFF to #B98CFF) used sparingly. Persistent glass sidebar nav across all pages. No user authentication for v1.

---

## 8. Order of operations

1. ~~Set up Supabase project, create tables~~ ✅ done
2. ~~n8n workflow with Supabase insert/update steps~~ ✅ done and tested
3. **→ You are here:** Hand this document to Claude Code to scaffold the full app.
4. Set env vars: `N8N_WEBHOOK_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
5. Test end-to-end: run a search from `/search`, confirm it lands in Supabase, confirm it shows up on the dashboard and `/searches`.

---

## 9. Optional v3 (well beyond current scope, just so it's on your radar)
- Auth (so this is actually a multi-user SaaS instead of one shared dashboard) — Supabase Auth is the natural fit since you're already on Supabase.
- AI-based auto-categorization of businesses instead of manual category picking.
- Async scraping + realtime dashboard updates (Section 6's v2 option).
- Usage limits / billing if you ever want to charge for this.
