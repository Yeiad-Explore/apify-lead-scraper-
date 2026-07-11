"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/types";

const CUSTOM = "__custom__";

const LOADING_STEPS = [
  "Contacting the scraper…",
  "Crawling Google Maps…",
  "Saving leads to your database…",
];

export default function SearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setError("Type what you want to search for first.");
      return;
    }
    const chosenCategory =
      category === CUSTOM ? customCategory.trim() || "Other" : category;

    setError(null);
    setSubmitting(true);
    setStep(0);

    // Advance the loading copy while the synchronous scrape runs (10–60s+).
    const ticker = setInterval(
      () => setStep((s) => Math.min(s + 1, LOADING_STEPS.length - 1)),
      8000
    );

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, category: chosenCategory }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Something went wrong. Try again.");
      }
      router.push(`/searches/${data.searchId}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setSubmitting(false);
    } finally {
      clearInterval(ticker);
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={submitting}>
      <div className="glow-ring glass rounded-2xl p-2">
        <div className="flex items-center gap-2">
          <svg
            viewBox="0 0 24 24"
            className="ml-3 h-5 w-5 shrink-0 text-ink-faint"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <label htmlFor="query" className="sr-only">
            What are you looking for?
          </label>
          <input
            id="query"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="coffee shops in Dhaka"
            disabled={submitting}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-3.5 text-base text-ink outline-none placeholder:text-ink-faint disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={submitting}
            className="shrink-0 cursor-pointer rounded-xl bg-accent-gradient px-5 py-3 text-sm font-semibold text-[#0B0F19] transition-opacity duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Scraping…" : "Scrape"}
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <span className="mr-1 text-xs uppercase tracking-[0.14em] text-ink-faint">
          Category
        </span>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            disabled={submitting}
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
              category === c
                ? "border-accent-blue/60 bg-accent-blue/15 text-accent-blue"
                : "border-white/15 bg-white/5 text-ink-dim hover:border-white/25 hover:text-ink"
            }`}
          >
            {c}
          </button>
        ))}
        <button
          type="button"
          disabled={submitting}
          onClick={() => setCategory(CUSTOM)}
          aria-pressed={category === CUSTOM}
          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
            category === CUSTOM
              ? "border-accent-violet/60 bg-accent-violet/15 text-accent-violet"
              : "border-white/15 bg-white/5 text-ink-dim hover:border-white/25 hover:text-ink"
          }`}
        >
          Custom…
        </button>
      </div>

      {category === CUSTOM && (
        <div className="mt-3 flex justify-center">
          <label htmlFor="custom-category" className="sr-only">
            Custom category
          </label>
          <input
            id="custom-category"
            type="text"
            value={customCategory}
            onChange={(e) => setCustomCategory(e.target.value)}
            placeholder="Type your own category"
            disabled={submitting}
            className="field w-64 text-center"
          />
        </div>
      )}

      <div aria-live="polite" className="mt-8 min-h-[3.5rem]">
        {submitting && (
          <div className="mx-auto flex max-w-sm flex-col items-center gap-3">
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-1/3 animate-[loading-slide_1.6s_ease-in-out_infinite] rounded-full bg-accent-gradient" />
            </div>
            <p className="animate-pulse-glow font-mono text-xs text-ink-dim">
              {LOADING_STEPS[step]} this usually takes 10–60 seconds
            </p>
          </div>
        )}
        {error && !submitting && (
          <p
            role="alert"
            className="mx-auto max-w-md rounded-xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-300"
          >
            {error}
          </p>
        )}
      </div>

    </form>
  );
}
