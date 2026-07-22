interface AdviceListProps {
  items: string[];
}

export default function AdviceList({ items }: AdviceListProps) {
  if (items.length === 0) return null;

  return (
    <div className="rounded-lg border border-trust/25 bg-trust-dim/20 p-5">
      <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wide text-trust">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
          />
        </svg>
        Recommended Actions
      </h3>
      <ol className="space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-3 text-sm text-ink-100">
            <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-trust/15 font-mono text-xs text-trust">
              {i + 1}
            </span>
            <span className="pt-0.5">{item}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
