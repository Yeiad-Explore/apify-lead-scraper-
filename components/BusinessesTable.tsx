"use client";

import { useMemo, useState } from "react";
import CategoryChip from "@/components/CategoryChip";
import type { Business } from "@/lib/types";

type RatingSort = "none" | "desc" | "asc";

export default function BusinessesTable({
  businesses,
}: {
  businesses: Business[];
}) {
  const [category, setCategory] = useState("all");
  const [nameQuery, setNameQuery] = useState("");
  const [ratingSort, setRatingSort] = useState<RatingSort>("none");

  const categories = useMemo(
    () =>
      [
        ...new Set(businesses.map((b) => b.category).filter(Boolean)),
      ] as string[],
    [businesses]
  );

  const rows = useMemo(() => {
    const q = nameQuery.trim().toLowerCase();
    let filtered = businesses.filter(
      (b) =>
        (category === "all" || b.category === category) &&
        (!q || (b.name ?? "").toLowerCase().includes(q))
    );
    if (ratingSort !== "none") {
      filtered = [...filtered].sort((a, b) => {
        const ra = a.rating ?? -1;
        const rb = b.rating ?? -1;
        return ratingSort === "desc" ? rb - ra : ra - rb;
      });
    }
    return filtered;
  }, [businesses, category, nameQuery, ratingSort]);

  function cycleRatingSort() {
    setRatingSort((s) =>
      s === "none" ? "desc" : s === "desc" ? "asc" : "none"
    );
  }

  return (
    <div className="glass overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3">
        <label htmlFor="name-search" className="sr-only">
          Search by name
        </label>
        <div className="relative">
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="name-search"
            type="search"
            value={nameQuery}
            onChange={(e) => setNameQuery(e.target.value)}
            placeholder="Search by name…"
            className="field w-56 pl-9"
          />
        </div>

        <label htmlFor="biz-category-filter" className="sr-only">
          Filter by category
        </label>
        <select
          id="biz-category-filter"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="field"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <span className="ml-auto font-mono text-xs text-ink-faint">
          {rows.length} shown
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-ink-dim">
          {businesses.length === 0
            ? "No businesses saved yet — run a search first."
            : "No businesses match these filters."}
        </p>
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Address</th>
                <th>Phone</th>
                <th>
                  <button
                    type="button"
                    onClick={cycleRatingSort}
                    className={`inline-flex cursor-pointer items-center gap-1 uppercase tracking-[0.1em] transition-colors duration-200 hover:text-ink ${
                      ratingSort !== "none" ? "text-accent-blue" : ""
                    }`}
                    aria-label={`Sort by rating: ${
                      ratingSort === "none"
                        ? "unsorted"
                        : ratingSort === "desc"
                          ? "highest first"
                          : "lowest first"
                    }`}
                  >
                    Rating
                    <svg
                      viewBox="0 0 24 24"
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        ratingSort === "asc" ? "rotate-180" : ""
                      } ${ratingSort === "none" ? "opacity-40" : ""}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 5v14m0 0 5-5m-5 5-5-5" />
                    </svg>
                  </button>
                </th>
                <th>Website</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id}>
                  <td className="max-w-[240px]">
                    <span className="block truncate font-medium text-ink">
                      {b.name || "—"}
                    </span>
                  </td>
                  <td>
                    <CategoryChip category={b.category} />
                  </td>
                  <td className="max-w-[280px] text-ink-dim">
                    <span className="block truncate">{b.address ?? "—"}</span>
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs">
                    {b.phone ? (
                      <a
                        href={`tel:${b.phone}`}
                        className="text-ink-dim transition-colors duration-200 hover:text-accent-blue"
                      >
                        {b.phone}
                      </a>
                    ) : (
                      <span className="text-ink-faint">—</span>
                    )}
                  </td>
                  <td className="font-mono text-ink">
                    {b.rating != null ? Number(b.rating).toFixed(1) : "—"}
                  </td>
                  <td>
                    {b.website ? (
                      <a
                        href={b.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex cursor-pointer items-center gap-1 text-xs text-accent-blue transition-colors duration-200 hover:text-accent-violet"
                      >
                        Visit
                        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M7 17 17 7M9 7h8v8" />
                        </svg>
                      </a>
                    ) : (
                      <span className="text-xs text-ink-faint">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
