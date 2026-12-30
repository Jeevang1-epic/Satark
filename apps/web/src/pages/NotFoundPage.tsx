import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center space-y-4">
      <span className="font-mono text-xs uppercase tracking-widest text-[var(--satark-signal-orange)]">
        404 &bull; Route Not Found
      </span>
      <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--satark-ink)]">
        This evidence file does not exist
      </h1>
      <p className="text-sm text-[var(--satark-ink-secondary)] max-w-md">
        The link may have expired or moved. Return to the Satark overview or open a fresh evidence
        check.
      </p>
      <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--satark-ink)] text-[#FAF7F0] text-sm font-medium hover:bg-[#2a2824] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Overview</span>
        </Link>
        <Link
          to="/demo"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--satark-border-strong)] bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] text-sm font-medium hover:bg-[var(--satark-paper-muted)] transition-colors"
        >
          <span>Open Demo Desk</span>
        </Link>
      </div>
    </div>
  );
}
