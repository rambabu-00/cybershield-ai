import type { RetrievedKnowledge } from "@/types/analysis";

interface KnowledgePanelProps {
  knowledge: RetrievedKnowledge[];
}

export default function KnowledgePanel({ knowledge }: KnowledgePanelProps) {
  if (knowledge.length === 0) {
    return (
      <div className="rounded-lg border border-base-700 bg-base-850 p-5">
        <h3 className="mb-2 font-display text-sm font-semibold uppercase tracking-wide text-ink-300">
          Retrieved Knowledge
        </h3>
        <p className="text-sm text-ink-500">
          No closely matching reference material was found for this email.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-base-700 bg-base-850 p-5">
      <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wide text-ink-300">
        Retrieved Knowledge
      </h3>
      <div className="space-y-3">
        {knowledge.map((k) => (
          <div key={k.id} className="rounded-md border border-base-700 bg-base-900 p-3.5">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="font-medium text-sm text-ink-100">{k.title}</span>
              <span className="whitespace-nowrap font-mono text-[10px] text-trust">
                {Math.round(k.similarity * 100)}% match
              </span>
            </div>
            <span className="mb-2 inline-block rounded bg-base-800 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-ink-500">
              {k.category.replace(/_/g, " ")}
            </span>
            <p className="text-xs leading-relaxed text-ink-300">{k.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
