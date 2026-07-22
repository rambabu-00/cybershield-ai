interface TrustGaugeProps {
  score: number; // 0-100
  label?: string;
}

export default function TrustGauge({ score, label = "Trust Score" }: TrustGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const color = clamped >= 70 ? "#2DD4BF" : clamped >= 40 ? "#F5A524" : "#EF4444";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-32 w-32">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#232D39" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.9s ease-out, stroke 0.5s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-bold text-ink-100">{Math.round(clamped)}</span>
          <span className="font-mono text-[10px] text-ink-500">/ 100</span>
        </div>
      </div>
      <span className="font-mono text-xs uppercase tracking-widest text-ink-500">{label}</span>
    </div>
  );
}
