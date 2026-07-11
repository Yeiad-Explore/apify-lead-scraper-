export default function CategoryChip({
  category,
}: {
  category: string | null;
}) {
  if (!category) return <span className="text-ink-faint">—</span>;
  return (
    <span className="inline-flex items-center rounded-full border border-accent-blue/25 bg-accent-blue/10 px-2.5 py-0.5 text-xs text-accent-blue">
      {category}
    </span>
  );
}
