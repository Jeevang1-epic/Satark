import { Link } from 'react-router-dom';
import { Play, UploadCloud } from 'lucide-react';
import { SatarkWordmark } from '../brand/SatarkWordmark.js';
import { Button } from '../ui/Button.js';

export const Header: React.FC = () => {
  return (
    <header className="border-b border-[var(--satark-border)] bg-[var(--satark-canvas)]/90 backdrop-blur-sm sticky top-0 z-50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <SatarkWordmark size="md" showTagline={false} />

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--satark-ink-secondary)]">
          <a
            href="/#how-it-works"
            className="hover:text-[var(--satark-ink)] transition-colors focus:outline-none focus-visible:underline"
          >
            How it works
          </a>
          <a
            href="/#trust"
            className="hover:text-[var(--satark-ink)] transition-colors focus:outline-none focus-visible:underline"
          >
            Trust
          </a>
          <Link
            to="/check"
            className="hover:text-[var(--satark-ink)] transition-colors focus:outline-none focus-visible:underline font-semibold text-[var(--color-accent-amber)]"
          >
            Live Ingestion
          </Link>
          <Link
            to="/privacy"
            className="hover:text-[var(--satark-ink)] transition-colors focus:outline-none focus-visible:underline"
          >
            Privacy
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Button
            to="/check"
            variant="outline"
            size="sm"
            icon={<UploadCloud className="w-3.5 h-3.5" />}
            iconPosition="left"
          >
            New Live Case
          </Button>
          <Button
            to="/demo"
            variant="primary"
            size="sm"
            icon={<Play className="w-3.5 h-3.5 fill-current text-[var(--satark-signal-orange)]" />}
            iconPosition="left"
          >
            Run Demo Case
          </Button>
        </div>
      </div>
    </header>
  );
};
