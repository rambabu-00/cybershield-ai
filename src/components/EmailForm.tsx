import { useState, type FormEvent } from "react";
import type { EmailSubmission } from "@/types/analysis";

interface EmailFormProps {
  onSubmit: (submission: EmailSubmission) => void;
  isLoading: boolean;
}

interface FormErrors {
  subject?: string;
  sender?: string;
  body?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmailForm({ onSubmit, isLoading }: EmailFormProps) {
  const [subject, setSubject] = useState("");
  const [sender, setSender] = useState("");
  const [headers, setHeaders] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  function validate(): boolean {
    const next: FormErrors = {};
    if (!subject.trim()) next.subject = "Subject is required.";
    else if (subject.length > 500) next.subject = "Subject is too long (max 500 characters).";

    if (!sender.trim()) next.sender = "Sender email is required.";
    else if (!EMAIL_REGEX.test(sender.trim())) next.sender = "Enter a valid email address.";

    if (!body.trim()) next.body = "Email body is required.";
    else if (body.length > 20000) next.body = "Body is too long (max 20,000 characters).";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ subject: subject.trim(), sender: sender.trim(), headers: headers.trim() || undefined, body: body.trim() });
  }

  function handleClear() {
    setSubject("");
    setSender("");
    setHeaders("");
    setBody("");
    setErrors({});
  }

  const inputClass =
    "w-full rounded-md border bg-base-900 px-3.5 py-2.5 text-sm text-ink-100 placeholder:text-ink-500 focus:outline-none focus:ring-1 transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label htmlFor="subject" className="mb-1.5 block font-mono text-xs uppercase tracking-wide text-ink-500">
          Subject
        </label>
        <input
          id="subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Urgent: Verify your account now"
          className={`${inputClass} ${errors.subject ? "border-threat focus:ring-threat" : "border-base-700 focus:ring-trust"}`}
          disabled={isLoading}
          aria-invalid={!!errors.subject}
          aria-describedby={errors.subject ? "subject-error" : undefined}
        />
        {errors.subject && (
          <p id="subject-error" className="mt-1.5 text-xs text-threat">
            {errors.subject}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="sender" className="mb-1.5 block font-mono text-xs uppercase tracking-wide text-ink-500">
          Sender Email
        </label>
        <input
          id="sender"
          type="text"
          value={sender}
          onChange={(e) => setSender(e.target.value)}
          placeholder="security-alert@paypa1-verify.com"
          className={`${inputClass} font-mono ${errors.sender ? "border-threat focus:ring-threat" : "border-base-700 focus:ring-trust"}`}
          disabled={isLoading}
          aria-invalid={!!errors.sender}
          aria-describedby={errors.sender ? "sender-error" : undefined}
        />
        {errors.sender && (
          <p id="sender-error" className="mt-1.5 text-xs text-threat">
            {errors.sender}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="headers" className="mb-1.5 block font-mono text-xs uppercase tracking-wide text-ink-500">
          Optional Headers
        </label>
        <textarea
          id="headers"
          value={headers}
          onChange={(e) => setHeaders(e.target.value)}
          placeholder="Reply-To: another@domain.com&#10;Received: from ..."
          rows={3}
          className={`${inputClass} border-base-700 font-mono focus:ring-trust`}
          disabled={isLoading}
        />
      </div>

      <div>
        <label htmlFor="body" className="mb-1.5 block font-mono text-xs uppercase tracking-wide text-ink-500">
          Email Body
        </label>
        <textarea
          id="body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Paste the full email body here..."
          rows={10}
          className={`${inputClass} ${errors.body ? "border-threat focus:ring-threat" : "border-base-700 focus:ring-trust"}`}
          disabled={isLoading}
          aria-invalid={!!errors.body}
          aria-describedby={errors.body ? "body-error" : undefined}
        />
        <div className="mt-1 flex items-center justify-between">
          {errors.body ? (
            <p id="body-error" className="text-xs text-threat">
              {errors.body}
            </p>
          ) : (
            <span />
          )}
          <span className="font-mono text-[10px] text-ink-500">{body.length} / 20,000</span>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 rounded-md bg-trust px-6 py-3 font-medium text-base-950 shadow-glow transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? "Analyzing..." : "Analyze"}
        </button>
        <button
          type="button"
          onClick={handleClear}
          disabled={isLoading}
          className="rounded-md border border-base-700 px-6 py-3 font-medium text-ink-300 transition-colors hover:border-ink-500 hover:text-ink-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Clear
        </button>
      </div>
    </form>
  );
}
