// featureExtraction.ts
// Pure, deterministic extraction of structured signals from raw email
// text. No AI calls here - this feeds both the rule engine and the
// Gemini prompt context.

import type { ExtractedFeatures } from "./types.ts";

const URL_REGEX = /https?:\/\/[^\s<>"')]+/gi;
const SHORTENER_DOMAINS = [
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd",
  "buff.ly", "rebrand.ly", "cutt.ly", "shorte.st",
];
const IP_URL_REGEX = /https?:\/\/(\d{1,3}\.){3}\d{1,3}/i;

const URGENT_PHRASES = [
  "act now", "immediately", "urgent", "final notice", "account will be suspended",
  "act fast", "within 24 hours", "verify your account", "immediate action required",
  "your account has been limited", "expire", "last chance",
];

const CREDENTIAL_PHRASES = [
  "confirm your password", "verify your password", "enter your password",
  "update your account information", "confirm your identity", "sign in to verify",
  "login to confirm", "re-enter your credentials",
];

const OTP_PHRASES = [
  "one-time password", "one time password", "verification code", "otp",
  "forward the code", "share the code", "confirm the code you received",
];

const FINANCIAL_SCAM_PHRASES = [
  "wire transfer", "gift card", "bank details", "payment overdue",
  "invoice attached", "processing fee", "claim your prize", "lottery",
  "inheritance", "tax refund", "update your billing",
];

const BRAND_NAMES = [
  "paypal", "microsoft", "apple", "amazon", "google", "netflix",
  "bank of america", "chase", "wells fargo", "docusign", "dropbox", "linkedin",
];

const SOCIAL_ENGINEERING_PHRASES = [
  "don't tell anyone", "keep this confidential", "i'm in a meeting",
  "can't talk right now", "trust me", "this is not a scam", "as ceo",
  "on behalf of", "do this quietly",
];

const SUSPICIOUS_KEYWORDS = [
  "password", "ssn", "social security", "credit card", "cvv",
  "click here", "verify now", "unusual activity", "suspended",
  "restricted", "limited access",
];

function countMatches(text: string, phrases: string[]): string[] {
  const lower = text.toLowerCase();
  return phrases.filter((phrase) => lower.includes(phrase));
}

function extractDomain(email: string): string {
  const match = email.match(/@([^\s>]+)/);
  return match ? match[1].toLowerCase().replace(/[>\]),.]+$/, "") : "";
}

// Very lightweight grammar heuristic: counts common ESL/phishing tells
// (double spaces, missing capitalization after periods, repeated punctuation)
// This is NOT a full grammar checker - it's a cheap signal, not a verdict.
function estimateGrammarIssues(text: string): number {
  let issues = 0;
  issues += (text.match(/\s{2,}/g) || []).length;
  issues += (text.match(/[.!?]{2,}/g) || []).length;
  issues += (text.match(/\b[a-z]\. [a-z]/g) || []).length; // lowercase after sentence end
  return issues;
}

export function extractFeatures(subject: string, sender: string, body: string, headers?: string): ExtractedFeatures {
  const fullText = `${subject}\n${body}\n${headers ?? ""}`;

  const urls = Array.from(new Set(fullText.match(URL_REGEX) ?? []));
  const urlShorteners = urls.filter((url) =>
    SHORTENER_DOMAINS.some((domain) => url.includes(domain))
  );
  const ipBasedUrls = urls.filter((url) => IP_URL_REGEX.test(url));

  const senderDomain = extractDomain(sender);

  // Reply-To mismatch: if headers contain a Reply-To that differs from sender domain
  let replyToMismatch = false;
  if (headers) {
    const replyToMatch = headers.match(/reply-to:\s*([^\n\r]+)/i);
    if (replyToMatch) {
      const replyDomain = extractDomain(replyToMatch[1]);
      if (replyDomain && senderDomain && replyDomain !== senderDomain) {
        replyToMismatch = true;
      }
    }
  }

  const brandImpersonation = BRAND_NAMES.filter((brand) => {
    const mentioned = fullText.toLowerCase().includes(brand);
    const domainMatches = senderDomain.includes(brand.replace(/\s/g, ""));
    return mentioned && !domainMatches;
  });

  return {
    urls,
    urlShorteners,
    ipBasedUrls,
    senderDomain,
    replyToMismatch,
    hasUrgentLanguage: countMatches(fullText, URGENT_PHRASES).length > 0,
    requestsCredentials: countMatches(fullText, CREDENTIAL_PHRASES).length > 0,
    requestsOtp: countMatches(fullText, OTP_PHRASES).length > 0,
    financialScamIndicators: countMatches(fullText, FINANCIAL_SCAM_PHRASES),
    brandImpersonation,
    grammarIssueCount: estimateGrammarIssues(fullText),
    socialEngineeringPhrases: countMatches(fullText, SOCIAL_ENGINEERING_PHRASES),
    suspiciousKeywords: countMatches(fullText, SUSPICIOUS_KEYWORDS),
  };
}
