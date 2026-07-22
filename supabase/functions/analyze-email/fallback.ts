// fallback.ts
// If Gemini is unavailable or returns something we can't validate,
// we still return a usable result derived purely from the rule
// engine, clearly labeled as degraded, rather than failing the
// whole request.

import type { RuleEngineResult, GeminiAnalysis } from "./types.ts";

export function buildFallbackAnalysis(ruleEngine: RuleEngineResult): GeminiAnalysis {
  const { ruleScore, triggeredRules } = ruleEngine;

  const classification = ruleScore >= 60 ? "phishing" : ruleScore >= 25 ? "suspicious" : "safe";
  const risk = ruleScore >= 75 ? "critical" : ruleScore >= 50 ? "high" : ruleScore >= 25 ? "medium" : "low";

  return {
    classification,
    confidence: 50, // deliberately capped - this is a lower-confidence fallback
    risk,
    trust_score: Math.max(0, 100 - ruleScore),
    summary:
      "AI-based analysis was unavailable, so this result is based only on rule-based signal detection. Treat this classification as a preliminary indicator, not a full assessment.",
    reasons: triggeredRules.map((r) => r.description),
    suspicious_indicators: triggeredRules.map((r) => r.label),
    advice: [
      "AI analysis could not be completed - review the flagged indicators manually.",
      "When in doubt, do not click links or provide credentials, and verify the sender through another channel.",
    ],
  };
}
