import React from 'react';
import { ShieldAlert, Building, UserCheck } from 'lucide-react';
import { PaperSurface } from '../../../components/ui/PaperSurface';
import { Badge } from '../../../components/ui/Badge';
import { DoodleSparkle } from '../../../components/doodles/DoodleSparkle';

export const MismatchComparison: React.FC = () => {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="font-editorial text-lg sm:text-xl font-bold text-[var(--satark-ink)]">
              Core Contradiction: Identity Divergence
            </h3>
            <DoodleSparkle className="w-5 h-5 text-[var(--satark-signal-orange)]" />
          </div>
          <p className="text-xs text-[var(--satark-ink-secondary)]">
            How Satark proves the inconsistency by comparing claimed authority against verified
            payment destination.
          </p>
        </div>
        <Badge variant="danger" size="sm">
          CRITICAL MISMATCH
        </Badge>
      </div>

      {/* Side-by-Side Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left Column: Claimed Authority */}
        <PaperSurface
          variant="sheet"
          padding="lg"
          className="bg-white border-2 border-[var(--satark-border)] space-y-3 relative overflow-hidden"
        >
          <div className="flex items-center justify-between pb-2 border-b border-[var(--satark-border-subtle)]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--satark-ink)]">
              <Building className="w-4 h-4 text-[var(--satark-trust-blue)]" />
              <span>Claimed Authority</span>
            </div>
            <Badge variant="default" size="sm">
              WhatsApp &amp; PDF Notice
            </Badge>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-bold text-base text-[var(--satark-ink)]">
              National Security Services
            </h4>
            <p className="text-xs text-[var(--satark-ink-secondary)]">
              Central Cyber Crime Investigation Directorate
            </p>
            <div className="p-2.5 rounded-lg bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)] text-xs font-mono space-y-1">
              <div>&bull; Mandate: Section 41A CrPC Arrest Warrant</div>
              <div>&bull; Demand: ₹18,500 "Statutory Bail Deposit"</div>
              <div>&bull; Tone: Strict urgency, 30m physical dispatch</div>
            </div>
          </div>
        </PaperSurface>

        {/* Right Column: Decoded Beneficiary */}
        <PaperSurface
          variant="sheet"
          padding="lg"
          className="bg-[var(--satark-signal-orange-light)]/30 border-2 border-[var(--satark-signal-orange)] space-y-3 relative overflow-hidden"
        >
          <div className="flex items-center justify-between pb-2 border-b border-[var(--satark-signal-orange-border)]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--satark-signal-orange)]">
              <UserCheck className="w-4 h-4" />
              <span>Actual Decoded Beneficiary</span>
            </div>
            <Badge variant="signal" size="sm">
              Decoded Payment QR
            </Badge>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-bold text-base text-[var(--satark-ink)]">
              Ravi Kumar (Private Citizen)
            </h4>
            <p className="font-mono text-xs font-bold text-[var(--satark-signal-orange)]">
              ravi.kumar1992@okicici
            </p>
            <div className="p-2.5 rounded-lg bg-white border border-[var(--satark-signal-orange-border)] text-xs font-mono space-y-1">
              <div>&bull; Account Type: Personal Savings Account</div>
              <div>&bull; Provider: ICICI Bank Retail UPI</div>
              <div>
                &bull; Institutional Treasury:{' '}
                <span className="text-[var(--satark-danger)] font-bold">NONE</span>
              </div>
            </div>
          </div>
        </PaperSurface>
      </div>

      {/* Divergence Verdict Banner */}
      <PaperSurface
        variant="sheet"
        padding="md"
        className="bg-[var(--satark-paper-pure)] border-2 border-[var(--satark-ink)] shadow-[3px_3px_0px_rgba(23,23,20,0.9)] flex items-start gap-3"
      >
        <ShieldAlert className="w-5 h-5 text-[var(--satark-danger)] shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs text-[var(--satark-ink)]">
          <p className="font-bold text-sm">The Golden Law Enforcement Rule:</p>
          <p className="leading-relaxed">
            In India, no police department, CBI, ED, court, or statutory cyber cell collects
            security bonds, bail, or fines via personal individual UPI handles or Google Pay
            accounts.
          </p>
          <p className="font-mono text-[11px] text-[var(--satark-danger)] font-semibold pt-1">
            VERDICT: Coordinated Impersonation &amp; Extortion Attempt
          </p>
        </div>
      </PaperSurface>
    </div>
  );
};
