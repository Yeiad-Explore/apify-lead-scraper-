import { supabaseRead } from "@/lib/supabase";
import SearchesTable from "@/components/SearchesTable";
import type { Search } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "All Searches — LeadScope" };

export default async function SearchesPage() {
  const { data, error } = await supabaseRead()
    .from("searches")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Supabase read failed: ${error.message}`);
  const searches = (data ?? []) as Search[];

  return (
    <div>
      <header className="animate-fade-up">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          All Searches
        </h1>
        <p className="mt-1.5 text-sm text-ink-dim">
          Every scrape you&apos;ve ever run —{" "}
          <span className="font-mono text-ink">{searches.length}</span> total.
        </p>
      </header>

      <div className="mt-8 animate-fade-up" style={{ animationDelay: "120ms" }}>
        <SearchesTable searches={searches} />
      </div>
    </div>
  );
}
