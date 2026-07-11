import type { Business } from "@/lib/types";

function Rating({ rating }: { rating: number | null }) {
  if (rating == null) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-mono text-xs text-amber-300">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-amber-400" aria-hidden="true">
        <path d="M12 2l2.9 6.26L21.5 9.3l-4.75 4.4 1.15 6.8L12 17.3l-5.9 3.2 1.15-6.8L2.5 9.3l6.6-1.04L12 2z" />
      </svg>
      {Number(rating).toFixed(1)}
    </span>
  );
}

export default function BusinessCard({
  business,
  index = 0,
}: {
  business: Business;
  index?: number;
}) {
  const b = business;
  return (
    <li
      className="glass glass-hover animate-fade-up flex flex-col gap-3 p-5"
      style={{ animationDelay: `${Math.min(index * 45, 450)}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-base font-semibold leading-snug text-ink">
          {b.name || "Unnamed business"}
        </h3>
        <Rating rating={b.rating} />
      </div>

      <div className="flex flex-col gap-2 text-sm text-ink-dim">
        {b.address && (
          <p className="flex items-start gap-2">
            <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>{b.address}</span>
          </p>
        )}
        {b.phone && (
          <p className="flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-ink-faint" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            <a
              href={`tel:${b.phone}`}
              className="font-mono text-xs text-ink transition-colors duration-200 hover:text-accent-blue"
            >
              {b.phone}
            </a>
          </p>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-3">
        {b.website ? (
          <a
            href={b.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-accent-blue transition-colors duration-200 hover:text-accent-violet"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z" />
            </svg>
            Website
          </a>
        ) : (
          <span className="text-xs text-ink-faint">No website</span>
        )}
        {b.category && (
          <span className="text-[11px] text-ink-faint">{b.category}</span>
        )}
      </div>
    </li>
  );
}
