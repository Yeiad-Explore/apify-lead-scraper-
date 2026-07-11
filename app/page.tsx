import Link from "next/link";
import { supabaseRead } from "@/lib/supabase";
import { formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import CategoryChip from "@/components/CategoryChip";
import type { Search } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getDashboardData() {
  const supabase = supabaseRead();
  const [searchCount, businessCount, categories, recent] = await Promise.all([
    supabase.from("searches").select("*", { count: "exact", head: true }),
    supabase.from("businesses").select("*", { count: "exact", head: true }),
    supabase.from("searches").select("category"),
    supabase
      .from("searches")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const firstError =
    searchCount.error ?? businessCount.error ?? categories.error ?? recent.error;
  if (firstError) throw new Error(`Supabase read failed: ${firstError.message}`);

  const tally = new Map<string, number>();
  for (const row of categories.data ?? []) {
    if (!row.category) continue;
    tally.set(row.category, (tally.get(row.category) ?? 0) + 1);
  }
  const topCategory =
    [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

  return {
    totalSearches: searchCount.count ?? 0,
    totalBusinesses: businessCount.count ?? 0,
    topCategory,
    recent: (recent.data ?? []) as Search[],
  };
}

function StatCard({
  label,
  value,
  sub,
  delay,
}: {
  label: string;
  value: string;
  sub: string;
  delay: string;
}) {
  return (
    <div
      className="glass animate-fade-up p-6"
      style={{ animationDelay: delay }}
    >
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-faint">
        {label}
      </p>
      <p className="mt-3 font-mono text-4xl font-semibold tracking-tight text-ink">
        {value}
      </p>
      <p className="mt-2 text-xs text-ink-dim">{sub}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const { totalSearches, totalBusinesses, topCategory, recent } =
    await getDashboardData();

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="animate-fade-up">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-ink-dim">
            Every search you run is saved here, categorized and browsable.
          </p>
        </div>
        <Link
          href="/search"
          className="animate-fade-up inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent-gradient px-5 py-2.5 text-sm font-semibold text-[#0B0F19] shadow-[0_0_24px_rgba(124,158,255,0.35)] transition-opacity duration-200 hover:opacity-90"
          style={{ animationDelay: "80ms" }}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New Search
        </Link>
      </header>

      <section
        aria-label="Summary stats"
        className="mt-8 grid gap-4 sm:grid-cols-3"
      >
        <StatCard
          label="Searches Run"
          value={String(totalSearches)}
          sub="total scrape runs saved"
          delay="60ms"
        />
        <StatCard
          label="Businesses Saved"
          value={String(totalBusinesses)}
          sub="leads across all searches"
          delay="140ms"
        />
        <StatCard
          label="Top Category"
          value={topCategory}
          sub="most-used search category"
          delay="220ms"
        />
      </section>

      <section className="mt-10 animate-fade-up" style={{ animationDelay: "300ms" }}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">
            Recent Searches
          </h2>
          <Link
            href="/searches"
            className="text-sm text-accent-blue transition-colors duration-200 hover:text-accent-violet"
          >
            View all →
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="glass flex flex-col items-center gap-3 px-6 py-14 text-center">
            <p className="font-display text-lg text-ink">No searches yet</p>
            <p className="max-w-sm text-sm text-ink-dim">
              Run your first Google Maps scrape and it will show up here with
              its results saved to your database.
            </p>
            <Link
              href="/search"
              className="mt-2 cursor-pointer rounded-xl border border-accent-blue/40 px-4 py-2 text-sm text-accent-blue transition-colors duration-200 hover:bg-accent-blue/10"
            >
              Run your first search
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {recent.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/searches/${s.id}`}
                  className="glass glass-hover flex cursor-pointer flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink">{s.query}</p>
                    <p className="mt-0.5 font-mono text-xs text-ink-faint">
                      {formatDateTime(s.created_at)}
                    </p>
                  </div>
                  <CategoryChip category={s.category} />
                  <span className="font-mono text-sm text-ink-dim">
                    {s.result_count ?? 0}{" "}
                    <span className="text-ink-faint">leads</span>
                  </span>
                  <StatusBadge status={s.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
