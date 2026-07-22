import type { RiskLevel } from "@/types/analysis";

interface ThreatMeterProps {
  risk: RiskLevel;
  score: number; // 0-100, where 100 = most dangerous
}

const RISK_CONFIG: Record<RiskLevel, { color: string; label: string }> = {
  low: { color: "#2DD4BF", label: "Low" },
  medium: { color: "#F5A524", label: "Medium" },
  high: { color: "#F97316", label: "High" },
  critical: { color: "#EF4444", label: "Critical" },
};

// Draws a semicircular gauge from -90deg to +90deg, split into 4
// segments, with a needle rotated to the current score.
export default function ThreatMeter({ risk, score }: ThreatMeterProps) {
  const config = RISK_CONFIG[risk];
  const clampedScore = Math.max(0, Math.min(100, score));
  const needleAngle = -90 + (clampedScore / 100) * 180;

  const segments = [
    { color: "#2DD4BF", from: 0, to: 25 },
    { color: "#F5A524", from: 25, to: 55 },
    { color: "#F97316", from: 55, to: 80 },
    { color: "#EF4444", from: 80, to: 100 },
  ];

  const radius = 90;
  const cx = 100;
  const cy = 100;

  function polarToCartesian(angleDeg: number) {
    const angleRad = (angleDeg - 90) * (Math.PI / 180);
    return {
      x: cx + radius * Math.cos(angleRad),
      y: cy + radius * Math.sin(angleRad),
    };
  }

  function describeArc(fromPct: number, toPct: number) {
    const startAngle = -90 + (fromPct / 100) * 180;
    const endAngle = -90 + (toPct / 100) * 180;
    const start = polarToCartesian(startAngle);
    const end = polarToCartesian(endAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
  }

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 115" className="w-64">
        {segments.map((seg) => (
          <path
            key={seg.color}
            d={describeArc(seg.from, seg.to)}
            fill="none"
            stroke={seg.color}
            strokeWidth="14"
            strokeLinecap="butt"
            opacity="0.85"
          />
        ))}
        {/* Needle */}
        <g
          style={{
            transform: `rotate(${needleAngle}deg)`,
            transformOrigin: `${cx}px ${cy}px`,
            transition: "transform 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          <line x1={cx} y1={cy} x2={cx} y2={cy - radius + 18} stroke="#E7ECF2" strokeWidth="3" strokeLinecap="round" />
        </g>
        <circle cx={cx} cy={cy} r="6" fill="#E7ECF2" />
      </svg>
      <div className="-mt-2 text-center">
        <div className="font-display text-3xl font-bold" style={{ color: config.color }}>
          {config.label}
        </div>
        <div className="font-mono text-xs uppercase tracking-widest text-ink-500">
          Threat score {Math.round(clampedScore)}/100
        </div>
      </div>
    </div>
  );
}
