import { Link } from "react-router-dom";
import Hero from "@/components/Hero";

const PIPELINE_STEPS = [
  { title: "Feature Extraction", desc: "URLs, sender domain, urgency, credential requests, and 10+ other structured signals are pulled from the raw email." },
  { title: "Rule Engine", desc: "Deterministic checks score known phishing patterns — shorteners, IP links, OTP requests, brand impersonation — independent of any AI call." },
  { title: "RAG Retrieval", desc: "The email is embedded and matched against a pgvector knowledge base of real phishing patterns and security guidance." },
  { title: "Gemini Reasoning", desc: "Gemini 2.5 Flash reasons over the features, rules, and retrieved context to produce a final, evidence-backed verdict." },
];

export default function Landing() {
  return (
    <div>
      <Hero />

      <section className="mx-auto max-w-5xl px-6 py-20">
        <div className="mb-12 text-center">
          <h2 className="font-display text-3xl font-bold text-ink-100">How the pipeline works</h2>
          <p className="mt-3 text-ink-300">Four stages, each one auditable — nothing is a black box.</p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PIPELINE_STEPS.map((step, i) => (
            <div key={step.title} className="rounded-lg border border-base-700 bg-base-850 p-5">
              <div className="mb-3 font-mono text-xs text-trust">{String(i + 1).padStart(2, "0")}</div>
              <h3 className="mb-2 font-display font-semibold text-ink-100">{step.title}</h3>
              <p className="text-sm leading-relaxed text-ink-300">{step.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 flex justify-center">
          <Link
            to="/analyzer"
            className="rounded-md bg-trust px-8 py-3 font-medium text-base-950 shadow-glow transition-transform hover:scale-[1.02]"
          >
            Try the analyzer
          </Link>
        </div>
      </section>
    </div>
  );
}
