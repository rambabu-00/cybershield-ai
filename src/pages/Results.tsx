import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchScanById } from "@/lib/api";
import type { EmailScan } from "@/types/analysis";
import ResultCard from "@/components/ResultCard";
import ReasonList from "@/components/ReasonList";
import AdviceList from "@/components/AdviceList";
import KnowledgePanel from "@/components/KnowledgePanel";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorAlert from "@/components/ErrorAlert";

export default function Results() {
  const { id } = useParams<{ id: string }>();
  const [scan, setScan] = useState<EmailScan | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchScanById(id).then((result) => {
      if (!result) {
        setNotFound(true);
      } else {
        setScan(result);
      }
      setLoading(false);
    });
  }, [id]);

  function buildReportText(scan: EmailScan): string {
    return [
      `CyberShield AI — Analysis Report`,
      `Generated: ${new Date(scan.created_at).toLocaleString()}`,
      ``,
      `Subject: ${scan.subject}`,
      `Sender: ${scan.sender}`,
      ``,
      `Classification: ${scan.classification.toUpperCase()}`,
      `Risk: ${scan.risk.toUpperCase()}`,
      `Confidence: ${Math.round(scan.confidence)}%`,
      `Trust Score: ${Math.round(scan.trust_score)}/100`,
      ``,
      `Summary:`,
      scan.summary,
      ``,
      `Reasons:`,
      ...scan.reasons.map((r) => `  - ${r}`),
      ``,
      `Suspicious Indicators:`,
      ...scan.suspicious_indicators.map((s) => `  - ${s}`),
      ``,
      `Advice:`,
      ...scan.advice.map((a, i) => `  ${i + 1}. ${a}`),
    ].join("\n");
  }

  async function handleCopyReport() {
    if (!scan) return;
    await navigator.clipboard.writeText(buildReportText(scan));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleExportPdf() {
    if (!scan) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    const text = buildReportText(scan);
    const lines = doc.splitTextToSize(text, 180);
    doc.setFont("courier", "normal");
    doc.setFontSize(10);
    doc.text(lines, 15, 20);
    doc.save(`cybershield-report-${scan.id.slice(0, 8)}.pdf`);
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner label="Loading scan..." />
      </div>
    );
  }

  if (notFound || !scan) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <ErrorAlert message="This scan could not be found, or you don't have access to it." />
        <Link to="/history" className="mt-4 inline-block text-trust hover:underline">
          Back to history
        </Link>
      </div>
    );
  }

  const analysis = scan.analysis as unknown as {
    retrievedKnowledge?: EmailScan["analysis"]["retrievedKnowledge"];
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-100">{scan.subject}</h1>
          <p className="mt-1 font-mono text-xs text-ink-500">
            From {scan.sender} · {new Date(scan.created_at).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopyReport}
            className="rounded-md border border-base-700 px-4 py-2 text-sm text-ink-300 transition-colors hover:border-ink-500 hover:text-ink-100"
          >
            {copied ? "Copied!" : "Copy Report"}
          </button>
          <button
            onClick={handleExportPdf}
            className="rounded-md bg-trust px-4 py-2 text-sm font-medium text-base-950 transition-opacity hover:opacity-90"
          >
            Export PDF
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <ResultCard scan={scan} />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="rounded-xl border border-base-700 bg-base-850 p-6">
            <ReasonList title="Reasons" items={scan.reasons} />
          </div>
          <div className="rounded-xl border border-base-700 bg-base-850 p-6">
            <ReasonList title="Suspicious Indicators" items={scan.suspicious_indicators} variant="danger" />
          </div>
        </div>

        <AdviceList items={scan.advice} />

        <KnowledgePanel knowledge={analysis.retrievedKnowledge ?? []} />
      </div>
    </div>
  );
}
