"use client";

import type { Business } from "@/lib/types";

function csvEscape(value: string | number | null): string {
  if (value == null) return "";
  const s = String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function ExportCsvButton({
  businesses,
  filename,
}: {
  businesses: Business[];
  filename: string;
}) {
  function handleExport() {
    const header = ["Name", "Address", "Phone", "Rating", "Website", "Category"];
    const lines = [
      header.join(","),
      ...businesses.map((b) =>
        [b.name, b.address, b.phone, b.rating, b.website, b.category]
          .map(csvEscape)
          .join(",")
      ),
    ];
    // ﻿ BOM so Excel opens the file as UTF-8
    const blob = new Blob(["﻿" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={businesses.length === 0}
      className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-ink transition-colors duration-200 hover:border-accent-blue/50 hover:bg-accent-blue/10 hover:text-accent-blue disabled:cursor-not-allowed disabled:opacity-40"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
      </svg>
      Export CSV
    </button>
  );
}
