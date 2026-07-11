import { supabaseRead } from "@/lib/supabase";
import BusinessesTable from "@/components/BusinessesTable";
import type { Business } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "All Businesses — LeadScope" };

export default async function BusinessesPage() {
  const { data, error } = await supabaseRead()
    .from("businesses")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Supabase read failed: ${error.message}`);
  const businesses = (data ?? []) as Business[];

  return (
    <div>
      <header className="animate-fade-up">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          All Businesses
        </h1>
        <p className="mt-1.5 text-sm text-ink-dim">
          Every lead ever saved, across all searches —{" "}
          <span className="font-mono text-ink">{businesses.length}</span>{" "}
          total.
        </p>
      </header>

      <div className="mt-8 animate-fade-up" style={{ animationDelay: "120ms" }}>
        <BusinessesTable businesses={businesses} />
      </div>
    </div>
  );
}
