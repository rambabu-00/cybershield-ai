interface LoadingSpinnerProps {
  label?: string;
}

export default function LoadingSpinner({ label = "Loading..." }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-2 border-base-700" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-trust" />
      </div>
      <span className="font-mono text-xs uppercase tracking-widest text-ink-500">{label}</span>
    </div>
  );
}
