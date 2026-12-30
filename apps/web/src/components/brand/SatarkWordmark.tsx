import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SatarkWordmarkProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  linkToHome?: boolean;
  className?: string;
}

export const SatarkWordmark: React.FC<SatarkWordmarkProps> = ({
  size = 'md',
  showTagline = false,
  linkToHome = true,
  className = '',
}) => {
  const content = (
    <div className={`flex items-center gap-2.5 select-none shrink-0 ${className}`}>
      <div
        className={`relative flex items-center justify-center rounded-lg bg-[var(--satark-ink)] text-[var(--satark-canvas)] transition-transform duration-150 hover:scale-[1.03] ${
          size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9'
        }`}
        aria-hidden="true"
      >
        <ShieldCheck
          className={size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5'}
        />
        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[var(--satark-signal-orange)] ring-2 ring-[var(--satark-canvas)]" />
      </div>
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-editorial font-bold tracking-tight text-[var(--satark-ink)] ${
              size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl'
            }`}
          >
            Satark
          </span>
          <span
            className={`font-editorial italic text-[var(--satark-ink-muted)] ${
              size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
            }`}
          >
            सतर्क
          </span>
        </div>
        {showTagline && (
          <span className="text-[10px] uppercase font-mono tracking-wider text-[var(--satark-ink-muted)] mt-0.5">
            Evidence Intelligence OS
          </span>
        )}
      </div>
    </div>
  );

  if (linkToHome) {
    return (
      <Link
        to="/"
        className="inline-flex shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--satark-ink)] rounded-md"
      >
        {content}
      </Link>
    );
  }

  return content;
};
