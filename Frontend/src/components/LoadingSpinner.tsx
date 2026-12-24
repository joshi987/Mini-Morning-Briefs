interface LoadingSpinnerProps {
  title?: string;
  subtitle?: string;
}

export function LoadingSpinner({
  title = 'Loading...',
  subtitle = 'Fetching the latest market data',
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-xl border border-slate-200/90 bg-white px-6 py-14 text-center shadow-sm ring-1 ring-slate-900/[0.02]"
    >
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-[3px] border-slate-200" />
        <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-slate-900" />
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-900">{title}</p>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}
