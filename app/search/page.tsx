import SearchForm from "@/components/SearchForm";

export const metadata = { title: "New Search — LeadScope" };

export default function SearchPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center py-10">
      <div className="w-full max-w-2xl text-center">
        <p
          className="animate-fade-up font-mono text-xs uppercase tracking-[0.28em] text-accent-blue"
          style={{ animationDelay: "40ms" }}
        >
          google maps → apify → supabase
        </p>
        <h1
          className="animate-fade-up mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl"
          style={{ animationDelay: "120ms" }}
        >
          Find your next <span className="gradient-text">leads</span>
        </h1>
        <p
          className="animate-fade-up mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-dim"
          style={{ animationDelay: "200ms" }}
        >
          Describe who you&apos;re looking for — like{" "}
          <span className="text-ink">&ldquo;coffee shops in Dhaka&rdquo;</span>{" "}
          — pick a category, and every result gets scraped and saved to your
          database.
        </p>

        <div className="animate-fade-up mt-10" style={{ animationDelay: "280ms" }}>
          <SearchForm />
        </div>
      </div>
    </div>
  );
}
