// types.ts - Edge Function local copy of shared analysis types.
// Deno Edge Functions deploy in isolation, so these are duplicated
// from src/types/analysis.ts rather than imported across the
// frontend/backend boundary. Keep in sync if you change one.

export type Classification = "safe" | "suspicious" | "phishing";
export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface ExtractedFeatures {
  urls: string[];
  urlShorteners: string[];
  ipBasedUrls: string[];
  senderDomain: string;
  replyToMismatch: boolean;
  hasUrgentLanguage: boolean;
  requestsCredentials: boolean;
  requestsOtp: boolean;
  financialScamIndicators: string[];
  brandImpersonation: string[];
  grammarIssueCount: number;
  socialEngineeringPhrases: string[];
  suspiciousKeywords: string[];
}

export interface RuleHit {
  id: string;
  label: string;
  weight: number;
  description: string;
}

export interface RuleEngineResult {
  ruleScore: number;
  triggeredRules: RuleHit[];
}

export interface RetrievedKnowledge {
  id: string;
  title: string;
  category: string;
  content: string;
  similarity: number;
}

export interface GeminiAnalysis {
  classification: Classification;
  confidence: number;
  risk: RiskLevel;
  trust_score: number;
  summary: string;
  reasons: string[];
  suspicious_indicators: string[];
  advice: string[];
}

export interface AnalyzeEmailRequest {
  subject: string;
  sender: string;
  headers?: string;
  body: string;
}
