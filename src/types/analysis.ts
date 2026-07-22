// Classification levels returned by the analysis pipeline
export type Classification = "safe" | "suspicious" | "phishing";
export type RiskLevel = "low" | "medium" | "high" | "critical";

// What the user submits on the Analyzer page
export interface EmailSubmission {
  subject: string;
  sender: string;
  headers?: string;
  body: string;
}

// Output of the deterministic feature extraction step (runs before Gemini)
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

// Output of the rule engine, scored purely from ExtractedFeatures (no AI)
export interface RuleEngineResult {
  ruleScore: number; // 0-100, higher = more suspicious
  triggeredRules: RuleHit[];
}

export interface RuleHit {
  id: string;
  label: string;
  weight: number;
  description: string;
}

// A single retrieved knowledge chunk used to ground Gemini's reasoning
export interface RetrievedKnowledge {
  id: string;
  title: string;
  category: string;
  content: string;
  similarity: number;
}

// The strict JSON contract Gemini must return - validated server-side
export interface GeminiAnalysis {
  classification: Classification;
  confidence: number; // 0-100
  risk: RiskLevel;
  trust_score: number; // 0-100
  summary: string;
  reasons: string[];
  suspicious_indicators: string[];
  advice: string[];
}

// Full record as stored in / read from email_scans
export interface EmailScan {
  id: string;
  user_id: string;
  created_at: string;
  subject: string;
  sender: string;
  email_body: string;
  headers: string | null;
  classification: Classification;
  confidence: number;
  risk: RiskLevel;
  trust_score: number;
  summary: string;
  reasons: string[];
  suspicious_indicators: string[];
  advice: string[];
  analysis: {
    features: ExtractedFeatures;
    ruleEngine: RuleEngineResult;
    retrievedKnowledge: RetrievedKnowledge[];
  };
}

// Request/response contract for the analyze-email Edge Function
export interface AnalyzeEmailRequest {
  subject: string;
  sender: string;
  headers?: string;
  body: string;
}

export interface AnalyzeEmailResponse {
  scan: EmailScan;
}

export interface ApiErrorResponse {
  error: string;
  code: "VALIDATION_ERROR" | "AI_UNAVAILABLE" | "INTERNAL_ERROR" | "RATE_LIMITED" | "UNAUTHORIZED";
}
