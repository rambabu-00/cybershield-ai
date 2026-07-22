import { useEffect, useMemo, useState } from "react";
import { fetchScanHistory, deleteScan, ApiError } from "@/lib/api";
import type { EmailScan } from "@/types/analysis";
import HistoryTable from "@/components/HistoryTable";
import SearchBar from "@/components/SearchBar";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorAlert from "@/components/ErrorAlert";

export default function History() {
  const [scans, setScans] = useState<EmailScan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    loadScans();
  }, []);

  async function loadScans() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchScanHistory();
      setScans(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load scan history.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    const previous = scans;
    setScans((s) => s.filter((scan) => scan.id !== id));
    try {
      await deleteScan(id);
    } catch (err) {
      setScans(previous);
      setError(err instanceof ApiError ? err.message : "Failed to delete scan.");
    }
  }

  const filtered = useMemo(() => {
    if (!query.trim()) return scans;
    const q = query.toLowerCase();
    return scans.filter(
      (s) => s.subject.toLowerCase().includes(q) || s.sender.toLowerCase().includes(q)
    );
  }, [scans, query]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink-100">Scan History</h1>
          <p className="mt-1 text-ink-300">Every email you've analyzed, most recent first.</p>
        </div>
        <div className="w-full sm:w-80">
          <SearchBar value={query} onChange={setQuery} />
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorAlert message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner label="Loading history..." />
        </div>
      ) : (
        <HistoryTable scans={filtered} onDelete={handleDelete} />
      )}
    </div>
  );
}
