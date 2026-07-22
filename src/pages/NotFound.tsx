import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <span className="font-mono text-sm uppercase tracking-widest text-threat">Error 404</span>
      <h1 className="mt-3 font-display text-4xl font-bold text-ink-100">Page not found</h1>
      <p className="mt-3 max-w-sm text-ink-300">
        The page you're looking for doesn't exist, or you don't have access to it.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-md bg-trust px-6 py-2.5 font-medium text-base-950 transition-opacity hover:opacity-90"
      >
        Back to home
      </Link>
    </div>
  );
}
