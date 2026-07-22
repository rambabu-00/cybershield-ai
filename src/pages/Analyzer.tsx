import { useState } from "react";
import { useNavigate } from "react-router-dom";
import EmailForm from "@/components/EmailForm";
import ErrorAlert from "@/components/ErrorAlert";
import LoadingSpinner from "@/components/LoadingSpinner";
import { analyzeEmail, ApiError } from "@/lib/api";
import type { EmailSubmission } from "@/types/analysis";

export default function Analyzer() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(submission: EmailSubmission) {
    setIsLoading(true);
    setError(null);
    try {
      const scan = await analyzeEmail(submission);
      navigate(`/results/${scan.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Something went wrong while analyzing this email. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-ink-100">Analyze an email</h1>
        <p className="mt-2 text-ink-300">
          Paste the details below. Nothing is sent anywhere except your own Supabase project and Gemini for analysis.
        </p>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorAlert message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <div className="rounded-xl border border-base-700 bg-base-850 p-6 sm:p-8">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 py-16">
            <LoadingSpinner label="Running detection pipeline..." />
            <p className="max-w-sm text-center text-xs text-ink-500">
              Extracting features, checking rules, retrieving knowledge, and reasoning with Gemini.
            </p>
          </div>
        ) : (
          <EmailForm onSubmit={handleSubmit} isLoading={isLoading} />
        )}
      </div>
    </div>
  );
}
