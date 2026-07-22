import { supabase } from "@/lib/supabase";
import type { EmailSubmission, EmailScan, ApiErrorResponse } from "@/types/analysis";

export class ApiError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
}

export async function analyzeEmail(submission: EmailSubmission): Promise<EmailScan> {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;

  if (!token) {
    throw new ApiError("You must be signed in to analyze an email.", "UNAUTHORIZED");
  }

  const { data, error } = await supabase.functions.invoke("analyze-email", {
    body: submission,
  });

  if (error) {
    // supabase-js surfaces non-2xx as `error` with context in error.context
    let message = error.message ?? "Analysis failed.";
    let code = "INTERNAL_ERROR";
    try {
      const parsed = (error as unknown as { context?: { json?: () => Promise<ApiErrorResponse> } })
        .context;
      if (parsed?.json) {
        const body = await parsed.json();
        message = body.error ?? message;
        code = body.code ?? code;
      }
    } catch {
      // fall through with generic message
    }
    throw new ApiError(message, code);
  }

  return (data as { scan: EmailScan }).scan;
}

export async function fetchScanHistory(limit = 50): Promise<EmailScan[]> {
  const { data, error } = await supabase
    .from("email_scans")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new ApiError(error.message, "INTERNAL_ERROR");
  return (data ?? []) as unknown as EmailScan[];
}

export async function fetchScanById(id: string): Promise<EmailScan | null> {
  const { data, error } = await supabase.from("email_scans").select("*").eq("id", id).single();
  if (error) return null;
  return data as unknown as EmailScan;
}

export async function deleteScan(id: string): Promise<void> {
  const { error } = await supabase.from("email_scans").delete().eq("id", id);
  if (error) throw new ApiError(error.message, "INTERNAL_ERROR");
}
