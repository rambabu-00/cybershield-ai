const STACK = [
  { label: "Frontend", value: "React, TypeScript, Tailwind CSS, React Router" },
  { label: "Backend", value: "Supabase Edge Functions (Deno)" },
  { label: "Database", value: "Supabase PostgreSQL + pgvector" },
  { label: "AI Reasoning", value: "Gemini 2.5 Flash" },
  { label: "Embeddings", value: "Gemini text-embedding-004" },
];

export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl font-bold text-ink-100">About CyberShield AI</h1>
      <p className="mt-4 leading-relaxed text-ink-300">
        CyberShield AI is a phishing email detection assistant built around a hybrid
        architecture: deterministic feature extraction and rule-based scoring run first,
        independent of any AI call, so there's always a baseline signal even if the AI
        step is unavailable. A lightweight retrieval-augmented generation (RAG) layer
        then grounds Gemini's reasoning in a curated knowledge base of real phishing
        patterns and security guidance, rather than asking it to judge from scratch.
      </p>

      <div className="mt-10 space-y-3">
        <h2 className="font-display text-lg font-semibold text-ink-100">Tech Stack</h2>
        <div className="overflow-hidden rounded-lg border border-base-700">
          {STACK.map((row, i) => (
            <div
              key={row.label}
              className={`flex items-center justify-between px-4 py-3 text-sm ${
                i % 2 === 0 ? "bg-base-850" : "bg-base-900"
              }`}
            >
              <span className="font-mono text-ink-500">{row.label}</span>
              <span className="text-ink-100">{row.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 rounded-lg border border-caution/30 bg-caution-dim/15 p-5">
        <h3 className="mb-2 font-display font-semibold text-caution">A note on limitations</h3>
        <p className="text-sm leading-relaxed text-ink-300">
          This tool provides a risk assessment to support your judgment, not a guarantee.
          AI classification can be wrong in either direction. When a result is uncertain
          or the stakes are high, verify the sender through an independent channel before
          acting on any request in the email.
        </p>
      </div>
    </div>
  );
}
