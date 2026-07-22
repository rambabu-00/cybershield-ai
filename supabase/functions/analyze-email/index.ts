// index.ts - analyze-email Edge Function
//
// Pipeline: auth check -> validate input -> extract features ->
// rule engine -> embed + retrieve knowledge (RAG) -> Gemini reasoning
// (with fallback) -> persist to email_scans -> return result.
//
// Deploy: supabase functions deploy analyze-email
// Secrets:  supabase secrets set GEMINI_API_KEY=...

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { extractFeatures } from "./featureExtraction.ts";
import { runRuleEngine } from "./ruleEngine.ts";
import { embedText, analyzeWithGemini } from "./gemini.ts";
import { buildFallbackAnalysis } from "./fallback.ts";
import type { AnalyzeEmailRequest, RetrievedKnowledge } from "./types.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// Basic input validation - bounds request size to avoid abuse and
// cost blowup on the Gemini call.
const MAX_BODY_LENGTH = 20000;
const MAX_SUBJECT_LENGTH = 500;

function validateRequest(payload: unknown): { valid: true; data: AnalyzeEmailRequest } | { valid: false; error: string } {
  if (typeof payload !== "object" || payload === null) {
    return { valid: false, error: "Request body must be a JSON object." };
  }
  const p = payload as Record<string, unknown>;

  if (typeof p.subject !== "string" || p.subject.trim().length === 0) {
    return { valid: false, error: "subject is required." };
  }
  if (typeof p.sender !== "string" || p.sender.trim().length === 0) {
    return { valid: false, error: "sender is required." };
  }
  if (typeof p.body !== "string" || p.body.trim().length === 0) {
    return { valid: false, error: "body is required." };
  }
  if (p.subject.length > MAX_SUBJECT_LENGTH) {
    return { valid: false, error: `subject exceeds ${MAX_SUBJECT_LENGTH} characters.` };
  }
  if (p.body.length > MAX_BODY_LENGTH) {
    return { valid: false, error: `body exceeds ${MAX_BODY_LENGTH} characters.` };
  }
  if (p.headers !== undefined && typeof p.headers !== "string") {
    return { valid: false, error: "headers must be a string if provided." };
  }

  return {
    valid: true,
    data: {
      subject: p.subject.trim(),
      sender: p.sender.trim(),
      body: p.body.trim(),
      headers: typeof p.headers === "string" ? p.headers.trim() : undefined,
    },
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed", code: "VALIDATION_ERROR" }, 405);
  }

  // Auth: forward the caller's JWT so RLS applies as that user, not as
  // an elevated role. This function never uses the service role key.
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return jsonResponse({ error: "Missing Authorization header", code: "UNAUTHORIZED" }, 401);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData?.user) {
    return jsonResponse({ error: "Invalid or expired session", code: "UNAUTHORIZED" }, 401);
  }
  const userId = userData.user.id;

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body", code: "VALIDATION_ERROR" }, 400);
  }

  const validation = validateRequest(payload);
  if (!validation.valid) {
    return jsonResponse({ error: validation.error, code: "VALIDATION_ERROR" }, 400);
  }
  const { subject, sender, body, headers } = validation.data;

  try {
    // 1. Feature extraction (deterministic, no AI)
    const features = extractFeatures(subject, sender, body, headers);

    // 2. Rule engine (deterministic scoring)
    const ruleEngine = runRuleEngine(features);

    // 3. RAG retrieval - embed the email, find similar knowledge
    let knowledge: RetrievedKnowledge[] = [];
    try {
      const queryEmbedding = await embedText(`${subject}\n${body}`);
      const { data: matches, error: matchError } = await supabase.rpc("match_knowledge_documents", {
        query_embedding: queryEmbedding,
        match_count: 4,
        match_threshold: 0.5,
      });
      if (matchError) {
        console.error("Knowledge retrieval failed:", matchError.message);
      } else if (matches) {
        knowledge = matches as RetrievedKnowledge[];
      }
    } catch (err) {
      console.error("Embedding/retrieval step failed, continuing without RAG context:", err);
    }

    // 4. Gemini reasoning, with graceful fallback to rule-engine-only result
    let analysis = await analyzeWithGemini({ subject, sender, headers, body }, features, ruleEngine, knowledge);
    let degraded = false;
    if (!analysis) {
      analysis = buildFallbackAnalysis(ruleEngine);
      degraded = true;
    }

    // 5. Persist
    const { data: inserted, error: insertError } = await supabase
      .from("email_scans")
      .insert({
        user_id: userId,
        subject,
        sender,
        email_body: body,
        headers: headers ?? null,
        classification: analysis.classification,
        confidence: analysis.confidence,
        risk: analysis.risk,
        trust_score: analysis.trust_score,
        summary: analysis.summary,
        reasons: analysis.reasons,
        suspicious_indicators: analysis.suspicious_indicators,
        advice: analysis.advice,
        analysis: {
          features,
          ruleEngine,
          retrievedKnowledge: knowledge,
          degraded,
        },
      })
      .select()
      .single();

    if (insertError) {
      console.error("Failed to persist scan:", insertError.message);
      return jsonResponse({ error: "Failed to save scan result", code: "INTERNAL_ERROR" }, 500);
    }

    return jsonResponse({ scan: inserted }, 200);
  } catch (err) {
    console.error("Unhandled error in analyze-email:", err);
    return jsonResponse({ error: "Internal server error", code: "INTERNAL_ERROR" }, 500);
  }
});
