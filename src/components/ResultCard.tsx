import type { EmailScan } from "@/types/analysis";
import ThreatMeter from "@/components/ThreatMeter";
import TrustGauge from "@/components/TrustGauge";

interface ResultCardProps {
  scan: EmailScan;
}

const CLASSIFICATION_STYLES: Record<string, { badge: string; text: string }> = {
  safe: { badge: "bg-trust-dim text-trust border-trust/40", text: "Safe" },
  suspicious: { badge: "bg-caution-dim text-caution border-caution/40", text: "Suspicious" },
  phishing: { badge: "bg-threat-dim text-threat border-threat/40", text: "Phishing" },
};

// Convert risk level to a rough 0-100 "danger" score for the ThreatMeter,
// anchored by confidence for finer-grained needle placement.
function riskToScore(risk: string, confidence: number): number {
  const base = { low: 12, medium: 40, high: 68, critical: 90 }[risk] ?? 50;
  const nudge = (confidence - 50) / 10;
  return Math.max(0, Math.min(100, base + nudge));
}

export default function ResultCard({ scan }: ResultCardProps) {
  const style = CLASSIFICATION_STYLES[scan.classification] ?? CLASSIFICATION_STYLES.suspicious;
  const isDegraded = (scan.analysis as unknown as { degraded?: boolean })?.degraded;

  return (
    <div className="rounded-xl border border-base-700 bg-base-850 p-6 sm:p-8">
      {isDegraded && (
        <div className="mb-5 rounded-md border border-caution/30 bg-caution-dim/20 px-3 py-2 text-xs text-caution">
          AI reasoning was unavailable for this scan — result is based on rule-engine signals only.
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-xs font-medium uppercase tracking-wide ${style.badge}`}
          >
            {style.text}
          </span>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-300">{scan.summary}</p>
        </div>
        <div className="text-right">
          <div className="font-mono text-xs text-ink-500">Confidence</div>
          <div className="font-display text-2xl font-bold text-ink-100">{Math.round(scan.confidence)}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 border-t border-base-700 pt-6 sm:grid-cols-2">
        <div className="flex justify-center">
          <ThreatMeter risk={scan.risk} score={riskToScore(scan.risk, scan.confidence)} />
        </div>
        <div className="flex justify-center">
          <TrustGauge score={scan.trust_score} />
        </div>
      </div>
    </div>
  );
}
