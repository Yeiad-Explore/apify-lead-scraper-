"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
import CategoryChip from "@/components/CategoryChip";
import { formatDate } from "@/lib/format";
import type { Search } from "@/lib/types";

export default function SearchesTable({ searches }: { searches: Search[] }) {
  const router = useRouter();
  const [category, setCategory] = useState("all");
  const [dateOrder, setDateOrder] = useState<"desc" | "asc">("desc");

  const categories = useMemo(
    () =>
      [...new Set(searches.map((s) => s.category).filter(Boolean))] as string[],
    [searches]
  );

  const rows = useMemo(() => {
    const filtered =
      category === "all"
        ? searches
        : searches.filter((s) => s.category === category);
    return [...filtered].sort((a, b) => {
      const diff =
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return dateOrder === "desc" ? -diff : diff;
    });
  }, [searches, category, dateOrder]);

  return (
    <div className="glass overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3">
        <label htmlFor="category-filter" className="text-xs text-ink-faint">
          Category
        </label>
        <select
          id="category-filter"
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
          No searches match this filter.
        </p>
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Query</th>
                <th>Category</th>
                <th>Location</th>
                <th className="text-right">Leads</th>
                <th>
                  <button
                    type="button"
                    onClick={() =>
                      setDateOrder((o) => (o === "desc" ? "asc" : "desc"))
                    }
                    className="inline-flex cursor-pointer items-center gap-1 uppercase tracking-[0.1em] transition-colors duration-200 hover:text-ink"
                    aria-label={`Sort by date, currently ${
                      dateOrder === "desc" ? "newest" : "oldest"
                    } first`}
                  >
                    Date
                    <svg
                      viewBox="0 0 24 24"
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        dateOrder === "asc" ? "rotate-180" : ""
                      }`}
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
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => router.push(`/searches/${s.id}`)}
                  className="cursor-pointer"
                >
                  <td className="max-w-[280px]">
                    <span className="block truncate font-medium text-ink">
                      {s.query}
                    </span>
                  </td>
                  <td>
                    <CategoryChip category={s.category} />
                  </td>
                  <td className="text-ink-dim">{s.location ?? "—"}</td>
                  <td className="text-right font-mono text-ink">
                    {s.result_count ?? 0}
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs text-ink-dim">
                    {formatDate(s.created_at)}
                  </td>
                  <td>
                    <StatusBadge status={s.status} />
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
