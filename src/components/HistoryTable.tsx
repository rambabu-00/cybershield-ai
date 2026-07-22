import { Link } from "react-router-dom";
import type { EmailScan } from "@/types/analysis";

interface HistoryTableProps {
  scans: EmailScan[];
  onDelete: (id: string) => void;
}

const CLASSIFICATION_DOT: Record<string, string> = {
  safe: "bg-trust",
  suspicious: "bg-caution",
  phishing: "bg-threat",
};

export default function HistoryTable({ scans, onDelete }: HistoryTableProps) {
  if (scans.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-base-700 p-12 text-center">
        <p className="text-ink-300">No scans yet.</p>
        <Link to="/analyzer" className="mt-2 inline-block text-sm text-trust hover:underline">
          Analyze your first email
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-base-700">
      <table className="w-full text-left text-sm">
        <thead className="bg-base-850">
          <tr className="font-mono text-xs uppercase tracking-wide text-ink-500">
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Subject</th>
            <th className="px-4 py-3">Sender</th>
            <th className="px-4 py-3">Risk</th>
            <th className="px-4 py-3">Confidence</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-base-700">
          {scans.map((scan) => (
            <tr key={scan.id} className="bg-base-900 transition-colors hover:bg-base-850">
              <td className="px-4 py-3">
                <span className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${CLASSIFICATION_DOT[scan.classification]}`} />
                  <span className="capitalize text-ink-100">{scan.classification}</span>
                </span>
              </td>
              <td className="max-w-[220px] truncate px-4 py-3 text-ink-100">
                <Link to={`/results/${scan.id}`} className="hover:text-trust hover:underline">
                  {scan.subject}
                </Link>
              </td>
              <td className="max-w-[180px] truncate px-4 py-3 font-mono text-xs text-ink-300">{scan.sender}</td>
              <td className="px-4 py-3 capitalize text-ink-300">{scan.risk}</td>
              <td className="px-4 py-3 text-ink-300">{Math.round(scan.confidence)}%</td>
              <td className="px-4 py-3 text-ink-500">{new Date(scan.created_at).toLocaleDateString()}</td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => onDelete(scan.id)}
                  className="text-ink-500 transition-colors hover:text-threat"
                  aria-label={`Delete scan of ${scan.subject}`}
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                    />
                  </svg>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
