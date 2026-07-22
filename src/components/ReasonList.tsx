interface ReasonListProps {
  title: string;
  items: string[];
  variant?: "neutral" | "danger";
  emptyLabel?: string;
}

export default function ReasonList({ title, items, variant = "neutral", emptyLabel = "None identified." }: ReasonListProps) {
  const dotColor = variant === "danger" ? "bg-threat" : "bg-trust";

  return (
    <div>
      <h3 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-ink-300">
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="text-sm text-ink-500">{emptyLabel}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-ink-100">
              <span className={`mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full ${dotColor}`} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
