import Link from "next/link";

export default function SearchNotFound() {
  return (
    <div className="glass mx-auto mt-20 max-w-md px-8 py-12 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.24em] text-ink-faint">
        404
      </p>
      <h1 className="mt-3 font-display text-2xl font-semibold">
        Search not found
      </h1>
      <p className="mt-2 text-sm text-ink-dim">
        This search doesn&apos;t exist or was deleted.
      </p>
      <Link
        href="/searches"
        className="mt-6 inline-block cursor-pointer rounded-xl border border-accent-blue/40 px-4 py-2 text-sm text-accent-blue transition-colors duration-200 hover:bg-accent-blue/10"
      >
        Back to all searches
      </Link>
    </div>
  );
}
