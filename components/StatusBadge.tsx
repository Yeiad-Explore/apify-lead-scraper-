const STYLES: Record<string, string> = {
  completed: "bg-emerald-400/10 text-emerald-300 border-emerald-400/25",
  pending: "bg-amber-400/10 text-amber-300 border-amber-400/25",
  failed: "bg-rose-400/10 text-rose-300 border-rose-400/25",
};

export default function StatusBadge({ status }: { status: string }) {
  const style = STYLES[status] ?? "bg-white/5 text-ink-dim border-white/15";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] lowercase tracking-wide ${style}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          status === "completed"
            ? "bg-emerald-400"
            : status === "pending"
              ? "animate-pulse-glow bg-amber-400"
              : status === "failed"
                ? "bg-rose-400"
                : "bg-ink-faint"
        }`}
      />
      {status}
    </span>
  );
}
