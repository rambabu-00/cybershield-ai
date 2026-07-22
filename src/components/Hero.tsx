import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="scanline relative overflow-hidden border-b border-base-700">
      <div className="absolute inset-0 bg-grid bg-grid opacity-40" />
      <div className="relative mx-auto max-w-5xl px-6 py-24 text-center sm:py-32">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-trust/30 bg-trust-dim/20 px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-trust">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-trust" />
          Hybrid detection engine online
        </div>

        <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-ink-100 sm:text-6xl">
          Know if it's phishing
          <br />
          <span className="text-trust">before you click.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-300">
          Paste a suspicious email and get an instant risk assessment — grounded in
          rule-based signal detection, retrieved threat intelligence, and Gemini
          reasoning. Not a black box: every verdict comes with the evidence behind it.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            to="/analyzer"
            className="rounded-md bg-trust px-8 py-3 font-medium text-base-950 shadow-glow transition-transform hover:scale-[1.02]"
          >
            Analyze an email
          </Link>
          <Link
            to="/about"
            className="rounded-md border border-base-700 px-8 py-3 font-medium text-ink-300 transition-colors hover:border-ink-500 hover:text-ink-100"
          >
            How it works
          </Link>
        </div>

        <div className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Feature Signals", value: "11+" },
            { label: "Rule Checks", value: "11" },
            { label: "RAG Knowledge Base", value: "pgvector" },
            { label: "Reasoning Model", value: "Gemini 2.5" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-lg border border-base-700 bg-base-850/60 p-4">
              <div className="font-display text-xl font-bold text-trust">{stat.value}</div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-wide text-ink-500">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
