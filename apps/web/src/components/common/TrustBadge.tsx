import React from 'react';
import { ShieldCheck, Eye, Lock } from 'lucide-react';

export const TrustBadge: React.FC = () => {
  return (
    <div className="bg-[var(--satark-trust-blue-light)] border border-[var(--satark-trust-blue-border)] rounded-xl p-4 text-xs space-y-2.5 max-w-xs shadow-[0_2px_8px_rgba(53,105,183,0.08)]">
      <div className="flex items-center gap-1.5 font-semibold text-[var(--satark-trust-blue)] uppercase tracking-wider text-[10px]">
        <ShieldCheck className="w-4 h-4 text-[var(--satark-trust-blue)]" />
        <span>Trusted By Design</span>
      </div>
      <div className="space-y-2 text-[var(--satark-ink-secondary)]">
        <div className="flex items-start gap-2">
          <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--satark-trust-blue)]" />
          <div>
            <p className="font-medium text-[var(--satark-ink)]">Evidence stays yours</p>
            <p className="text-[11px] text-[var(--satark-ink-muted)]">
              End-to-end private & never sold
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Eye className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--satark-trust-blue)]" />
          <div>
            <p className="font-medium text-[var(--satark-ink)]">Transparent reasoning</p>
            <p className="text-[11px] text-[var(--satark-ink-muted)]">
              Every finding links to source proof
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
