import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseRead } from "@/lib/supabase";
import { formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import CategoryChip from "@/components/CategoryChip";
import BusinessCard from "@/components/BusinessCard";
import ExportCsvButton from "@/components/ExportCsvButton";
import type { Business, Search } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Search Detail — LeadScope" };

export default async function SearchDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = supabaseRead();
  const [searchRes, businessesRes] = await Promise.all([
    supabase.from("searches").select("*").eq("id", params.id).maybeSingle(),
    supabase
      .from("businesses")
      .select("*")
      .eq("search_id", params.id)
      .order("rating", { ascending: false, nullsFirst: false }),
  ]);

  if (searchRes.error)
    throw new Error(`Supabase read failed: ${searchRes.error.message}`);
  if (!searchRes.data) notFound();
  if (businessesRes.error)
    throw new Error(`Supabase read failed: ${businessesRes.error.message}`);

  const search = searchRes.data as Search;
  const businesses = (businessesRes.data ?? []) as Business[];

  return (
    <div>
      <Link
        href="/searches"
        className="animate-fade-up inline-flex items-center gap-1.5 text-sm text-ink-dim transition-colors duration-200 hover:text-ink"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12H5m0 0 6 6m-6-6 6-6" />
        </svg>
        All searches
      </Link>

      <header
        className="glass animate-fade-up mt-4 flex flex-wrap items-center gap-x-8 gap-y-4 px-6 py-5"
        style={{ animationDelay: "80ms" }}
      >
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {search.query}
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink-dim">
            <span className="font-mono text-xs">
              {formatDateTime(search.created_at)}
            </span>
            <CategoryChip category={search.category} />
            <StatusBadge status={search.status} />
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-mono text-3xl font-semibold text-ink">
              {search.result_count ?? businesses.length}
            </p>
            <p className="text-[11px] uppercase tracking-[0.14em] text-ink-faint">
              leads
            </p>
          </div>
          <ExportCsvButton
            businesses={businesses}
            filename={`leadscope-${search.query.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.csv`}
          />
        </div>
      </header>

      {businesses.length === 0 ? (
        <div
          className="glass animate-fade-up mt-8 px-6 py-14 text-center"
          style={{ animationDelay: "160ms" }}
        >
          <p className="font-display text-lg text-ink">
            {search.status === "pending"
              ? "Still scraping…"
              : "No businesses saved for this search"}
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink-dim">
            {search.status === "pending"
              ? "Results land here as soon as the scrape finishes — refresh in a moment."
              : "The scrape completed without saving any results."}
          </p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {businesses.map((b, i) => (
            <BusinessCard key={b.id} business={b} index={i} />
          ))}
        </ul>
      )}
    </div>
  );
}
