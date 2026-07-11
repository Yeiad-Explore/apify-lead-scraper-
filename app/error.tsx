"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="glass mx-auto mt-20 max-w-lg px-8 py-12 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.24em] text-rose-300">
        something broke
      </p>
      <h1 className="mt-3 font-display text-2xl font-semibold">
        Couldn&apos;t load this page
      </h1>
      <p className="mt-3 break-words text-sm leading-relaxed text-ink-dim">
        {error.message.includes("Missing NEXT_PUBLIC_SUPABASE")
          ? "Supabase isn't configured yet. Copy .env.local.example to .env.local, fill in your Supabase URL and keys, then restart the dev server."
          : error.message}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 cursor-pointer rounded-xl border border-accent-blue/40 px-4 py-2 text-sm text-accent-blue transition-colors duration-200 hover:bg-accent-blue/10"
      >
        Try again
      </button>
    </div>
  );
}
