export default function Footer() {
  return (
    <footer className="border-t border-base-700 bg-base-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-ink-500 sm:flex-row">
        <p>&copy; {new Date().getFullYear()} CyberShield AI. Built for defensive security awareness.</p>
        <p className="font-mono text-xs">
          Hybrid detection: feature extraction &middot; rule engine &middot; RAG &middot; Gemini reasoning
        </p>
      </div>
    </footer>
  );
}
