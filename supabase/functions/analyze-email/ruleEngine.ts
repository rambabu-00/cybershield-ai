// ruleEngine.ts
// Deterministic scoring layer over ExtractedFeatures. Produces a
// 0-100 ruleScore and the list of triggered rules with explanations.
// This runs independently of Gemini so the app still has a signal if
// the AI call fails, and gives Gemini a pre-scored starting point
// rather than asking it to invent risk assessment from scratch.

import type { ExtractedFeatures, RuleEngineResult, RuleHit } from "./types.ts";

interface RuleDef {
  id: string;
  label: string;
  weight: number;
  test: (f: ExtractedFeatures) => boolean;
  describe: (f: ExtractedFeatures) => string;
}

const RULES: RuleDef[] = [
  {
    id: "url_shortener",
    label: "URL shortener detected",
    weight: 15,
    test: (f) => f.urlShorteners.length > 0,
    describe: (f) => `Contains ${f.urlShorteners.length} shortened URL(s) that obscure the true destination.`,
  },
  {
    id: "ip_url",
    label: "IP-based URL detected",
    weight: 20,
    test: (f) => f.ipBasedUrls.length > 0,
    describe: () => "Contains a link pointing directly to a raw IP address instead of a domain name.",
  },
  {
    id: "credential_request",
    label: "Requests credentials",
    weight: 25,
    test: (f) => f.requestsCredentials,
    describe: () => "Asks the recipient to confirm, verify, or re-enter a password or account credentials.",
  },
  {
    id: "otp_request",
    label: "Requests OTP / 2FA code",
    weight: 30,
    test: (f) => f.requestsOtp,
    describe: () => "Asks the recipient to share, forward, or confirm a one-time password or 2FA code.",
  },
  {
    id: "financial_scam",
    label: "Financial scam indicators",
    weight: 20,
    test: (f) => f.financialScamIndicators.length > 0,
    describe: (f) => `Contains financial-scam language: ${f.financialScamIndicators.slice(0, 3).join(", ")}.`,
  },
  {
    id: "brand_impersonation",
    label: "Possible brand impersonation",
    weight: 20,
    test: (f) => f.brandImpersonation.length > 0,
    describe: (f) => `Mentions ${f.brandImpersonation.join(", ")} but sender domain does not match.`,
  },
  {
    id: "urgency",
    label: "Urgent / pressure language",
    weight: 15,
    test: (f) => f.hasUrgentLanguage,
    describe: () => "Uses urgency or time-pressure phrasing designed to short-circuit careful review.",
  },
  {
    id: "social_engineering",
    label: "Social engineering phrasing",
    weight: 15,
    test: (f) => f.socialEngineeringPhrases.length > 0,
    describe: () => "Contains phrasing associated with social engineering (secrecy, authority pressure, urgency to act alone).",
  },
  {
    id: "reply_to_mismatch",
    label: "Reply-To domain mismatch",
    weight: 15,
    test: (f) => f.replyToMismatch,
    describe: () => "The Reply-To header points to a different domain than the sender address.",
  },
  {
    id: "grammar_issues",
    label: "Grammar/formatting inconsistencies",
    weight: 5,
    test: (f) => f.grammarIssueCount >= 3,
    describe: (f) => `Detected ${f.grammarIssueCount} grammar/formatting irregularities.`,
  },
  {
    id: "suspicious_keywords",
    label: "Suspicious keyword density",
    weight: 10,
    test: (f) => f.suspiciousKeywords.length >= 3,
    describe: (f) => `${f.suspiciousKeywords.length} suspicious keywords found (e.g. ${f.suspiciousKeywords.slice(0, 3).join(", ")}).`,
  },
];

export function runRuleEngine(features: ExtractedFeatures): RuleEngineResult {
  const triggeredRules: RuleHit[] = [];
  let rawScore = 0;

  for (const rule of RULES) {
    if (rule.test(features)) {
      triggeredRules.push({
        id: rule.id,
        label: rule.label,
        weight: rule.weight,
        description: rule.describe(features),
      });
      rawScore += rule.weight;
    }
  }

  const ruleScore = Math.min(100, rawScore);

  return { ruleScore, triggeredRules };
}
