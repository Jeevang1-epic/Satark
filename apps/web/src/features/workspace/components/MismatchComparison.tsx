import React from 'react';
import {
  ShieldAlert,
  Building,
  UserCheck,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Layers,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { PaperSurface } from '../../../components/ui/PaperSurface';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { useContradictionReveal, RevealStage } from '../hooks/useContradictionReveal';
import { EvidenceFieldAnchor } from '@satark/contracts';

interface MismatchComparisonProps {
  onNavigateToSource?:
    ((evidenceId: string, fieldAnchor?: EvidenceFieldAnchor | undefined) => void) | undefined;
  evidenceIds?:
    | {
        whatsappId: string;
        audioId: string;
        noticeId: string;
        qrId: string;
      }
    | undefined;
}

export const MismatchComparison: React.FC<MismatchComparisonProps> = ({
  onNavigateToSource,
  evidenceIds = {
    whatsappId: 'e0000000-0000-4000-8000-000000000001',
    audioId: 'e0000000-0000-4000-8000-000000000002',
    noticeId: 'e0000000-0000-4000-8000-000000000003',
    qrId: 'e0000000-0000-4000-8000-000000000004',
  },
}) => {
  const {
    isRevealed,
    stage,
    isCompleteComparison,
    canGoNext,
    canGoPrev,
    startReveal,
    nextStage,
    prevStage,
    goToStage,
    showCompleteComparison,
    replay,
    reset,
  } = useContradictionReveal(false);

  return (
    <div className="space-y-4" id="mismatch-comparison-root">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-2 border-b border-[var(--satark-border)]">
        <div className="space-y-1 max-w-xl">
          <div className="flex items-center gap-2">
            <h3 className="font-editorial text-lg sm:text-xl font-bold text-[var(--satark-ink)]">
              High-risk impersonation and payment-coercion pattern
            </h3>
            <Sparkles className="w-5 h-5 text-[var(--satark-signal-orange)] shrink-0" />
          </div>
          <p className="text-xs text-[var(--satark-ink-secondary)]">
            Protective Evidence Rule: cross-verifying claimed authority against deterministic
            payment route.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="danger" size="sm">
            CRITICAL CONTRADICTION
          </Badge>
        </div>
      </div>

      {/* State 1: Unrevealed Initial Prompt */}
      {!isRevealed && (
        <PaperSurface
          variant="sheet"
          padding="lg"
          className="bg-white border-2 border-[var(--satark-signal-orange-border)] p-6 space-y-4"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[var(--satark-signal-orange-light)] border border-[var(--satark-signal-orange-border)] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6 text-[var(--satark-signal-orange)]" />
            </div>
            <div className="space-y-1.5 flex-1">
              <h4 className="font-bold text-base text-[var(--satark-ink)]">
                Core Identity &amp; Routing Contradiction Detected
              </h4>
              <p className="text-xs sm:text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
                Satark detected a high-risk mismatch between the claimed government law enforcement
                authority and the personal recipient extracted from the payment QR code.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={startReveal}
                  aria-label="Reveal identity contradiction step by step"
                  icon={<Sparkles className="w-4 h-4 text-white" />}
                >
                  Reveal identity contradiction
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={showCompleteComparison}
                  aria-label="Show complete side-by-side comparison"
                  icon={<Layers className="w-4 h-4" />}
                >
                  Show complete comparison
                </Button>
              </div>
            </div>
          </div>
        </PaperSurface>
      )}

      {/* State 2: Interactive 3-Stage Stepper View */}
      {isRevealed && !isCompleteComparison && (
        <div className="space-y-4">
          {/* Stage Progress Tabs */}
          <div
            className="grid grid-cols-3 gap-2"
            role="tablist"
            aria-label="Contradiction reveal stages"
          >
            {[1, 2, 3].map((s) => {
              const currentStageNum = s as RevealStage;
              const isActive = stage === currentStageNum;
              const isPassed = stage > currentStageNum;
              return (
                <button
                  key={s}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => goToStage(currentStageNum)}
                  className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white border-2 border-[var(--satark-signal-orange)] shadow-xs'
                      : isPassed
                        ? 'bg-[var(--satark-paper-muted)] border-[var(--satark-border)] text-[var(--satark-ink-muted)]'
                        : 'bg-white/60 border-[var(--satark-border-subtle)] text-[var(--satark-ink-muted)]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase">
                    <span>Stage {s} of 3</span>
                    {isPassed && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--satark-verified-green)]" />
                    )}
                  </div>
                  <div
                    className={`font-semibold text-xs mt-0.5 truncate ${isActive ? 'text-[var(--satark-ink)]' : 'text-[var(--satark-ink-secondary)]'}`}
                  >
                    {s === 1 && '1. Claimed authority'}
                    {s === 2 && '2. Seeded payment beneficiary'}
                    {s === 3 && '3. Identity mismatch'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Stage 1 Content: Claimed Authority */}
          {stage === 1 && (
            <PaperSurface
              variant="sheet"
              padding="lg"
              className="bg-white border-2 border-[var(--satark-border-strong)] space-y-4 animate-in fade-in duration-200"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[var(--satark-border-subtle)]">
                <div className="flex items-center gap-2">
                  <Building className="w-5 h-5 text-[var(--satark-trust-blue)]" />
                  <div>
                    <h4 className="font-bold text-base text-[var(--satark-ink)]">
                      Stage 1: Claimed Authority
                    </h4>
                    <p className="text-xs text-[var(--satark-ink-secondary)]">
                      Government agency identity claimed in incoming communications
                    </p>
                  </div>
                </div>
                <Badge variant="default" size="sm">
                  WhatsApp &amp; PDF Notice
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)] space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)]">
                    Claimed Entity
                  </span>
                  <p className="font-bold text-sm text-[var(--satark-ink)]">
                    National Security Services
                  </p>
                  <p className="text-xs text-[var(--satark-ink-secondary)]">
                    Central Cyber Crime Investigation Directorate
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)] space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)]">
                    Purported Officer &amp; Mandate
                  </span>
                  <p className="font-bold text-sm text-[var(--satark-ink)]">
                    DSP Sharma (Cyber Cell)
                  </p>
                  <p className="text-xs text-[var(--satark-ink-secondary)]">
                    Section 41A CrPC Arrest Warrant Notice
                  </p>
                </div>
              </div>

              {/* Source Anchor Links */}
              <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono text-[11px] text-[var(--satark-ink-muted)] mr-1">
                  Inspect Source Anchors:
                </span>
                <button
                  onClick={() => onNavigateToSource?.(evidenceIds.whatsappId, 'claimedAgency')}
                  className="px-2.5 py-1 rounded bg-[var(--satark-paper-muted)] hover:bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] border border-[var(--satark-border)] font-mono text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>WhatsApp Message Claim</span>
                  <ExternalLink className="w-3 h-3 text-[var(--satark-ink-muted)]" />
                </button>
                <button
                  onClick={() => onNavigateToSource?.(evidenceIds.audioId, 'audioCoercion')}
                  className="px-2.5 py-1 rounded bg-[var(--satark-paper-muted)] hover:bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] border border-[var(--satark-border)] font-mono text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Voicenote Coercion</span>
                  <ExternalLink className="w-3 h-3 text-[var(--satark-ink-muted)]" />
                </button>
                <button
                  onClick={() => onNavigateToSource?.(evidenceIds.noticeId, 'noticeHeader')}
                  className="px-2.5 py-1 rounded bg-[var(--satark-paper-muted)] hover:bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] border border-[var(--satark-border)] font-mono text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Simulated Notice Sheet</span>
                  <ExternalLink className="w-3 h-3 text-[var(--satark-ink-muted)]" />
                </button>
              </div>
            </PaperSurface>
          )}

          {/* Stage 2 Content: Seeded Payment Beneficiary Extraction */}
          {stage === 2 && (
            <PaperSurface
              variant="sheet"
              padding="lg"
              className="bg-[var(--satark-signal-orange-light)]/20 border-2 border-[var(--satark-signal-orange)] space-y-4 animate-in fade-in duration-200"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[var(--satark-signal-orange-border)]">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[var(--satark-signal-orange)]" />
                  <div>
                    <h4 className="font-bold text-base text-[var(--satark-ink)]">
                      Stage 2: Seeded Payment Beneficiary Extraction
                    </h4>
                    <p className="text-xs text-[var(--satark-ink-secondary)]">
                      Seeded deterministic QR extraction from payment request
                    </p>
                  </div>
                </div>
                <Badge variant="signal" size="sm">
                  Decoded Payment QR
                </Badge>
              </div>

              {/* Truthful QR Label & Disclaimer */}
              <div className="p-3 rounded-lg bg-white border border-[var(--satark-border-subtle)] text-xs text-[var(--satark-ink-secondary)] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--satark-verified-green)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[var(--satark-ink)]">
                    Seeded deterministic QR extraction
                  </p>
                  <p className="text-[11px] text-[var(--satark-ink-muted)] mt-0.5">
                    No live QR image was processed in this demonstration. Parsed parameters
                    represent seeded demo fixtures.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-white border border-[var(--satark-signal-orange-border)] space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)]">
                    Registered Payee Name
                  </span>
                  <p className="font-bold text-base text-[var(--satark-ink)]">
                    Ravi Kumar (Private Citizen)
                  </p>
                  <p className="font-mono text-xs font-bold text-[var(--satark-signal-orange)]">
                    ravi.kumar1992@okicici
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-[var(--satark-signal-orange-border)] space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)]">
                    Account Type &amp; Demanded Amount
                  </span>
                  <p className="font-bold text-sm text-[var(--satark-ink)]">
                    Personal Savings UPI Handler
                  </p>
                  <p className="font-mono text-xs font-bold text-[var(--satark-signal-orange)]">
                    ₹18,500.00 (ICICI Bank Retail Gateway)
                  </p>
                </div>
              </div>

              {/* Source Anchor Link */}
              <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono text-[11px] text-[var(--satark-ink-muted)] mr-1">
                  Inspect Source Anchor:
                </span>
                <button
                  onClick={() => onNavigateToSource?.(evidenceIds.qrId, 'beneficiaryName')}
                  className="px-2.5 py-1 rounded bg-white hover:bg-[var(--satark-paper-muted)] text-[var(--satark-ink)] border border-[var(--satark-signal-orange-border)] font-mono text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Payment QR Payee Anchor</span>
                  <ExternalLink className="w-3 h-3 text-[var(--satark-signal-orange)]" />
                </button>
              </div>
            </PaperSurface>
          )}

          {/* Stage 3 Content: Identity Mismatch and Safe Conclusion */}
          {stage === 3 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Side-by-Side Direct Comparison Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left: Claimed Authority Summary */}
                <PaperSurface
                  variant="sheet"
                  padding="md"
                  className="bg-white border-2 border-[var(--satark-border)] space-y-2"
                >
                  <div className="flex items-center justify-between pb-1 border-b border-[var(--satark-border-subtle)] text-xs font-semibold text-[var(--satark-trust-blue)]">
                    <span className="flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5" />
                      Claimed Authority
                    </span>
                    <Badge variant="default" size="sm">
                      Government Agency
                    </Badge>
                  </div>
                  <h5 className="font-bold text-sm text-[var(--satark-ink)]">
                    National Security Services
                  </h5>
                  <p className="text-xs text-[var(--satark-ink-secondary)]">
                    Purported Central Cyber Cell demanding statutory bail deposit.
                  </p>
                </PaperSurface>

                {/* Right: Payment Beneficiary Summary */}
                <PaperSurface
                  variant="sheet"
                  padding="md"
                  className="bg-[var(--satark-signal-orange-light)]/30 border-2 border-[var(--satark-signal-orange)] space-y-2"
                >
                  <div className="flex items-center justify-between pb-1 border-b border-[var(--satark-signal-orange-border)] text-xs font-semibold text-[var(--satark-signal-orange)]">
                    <span className="flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5" />
                      Extracted Beneficiary
                    </span>
                    <Badge variant="signal" size="sm">
                      Personal Account
                    </Badge>
                  </div>
                  <h5 className="font-bold text-sm text-[var(--satark-ink)]">
                    Ravi Kumar (Private Citizen)
                  </h5>
                  <p className="font-mono text-xs font-bold text-[var(--satark-signal-orange)]">
                    ravi.kumar1992@okicici
                  </p>
                </PaperSurface>
              </div>

              {/* Protective Conclusion Banner */}
              <PaperSurface
                variant="sheet"
                padding="lg"
                className="bg-white border-2 border-[var(--satark-danger)] shadow-sm space-y-3"
              >
                <div className="flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-[var(--satark-danger)] shrink-0 mt-0.5" />
                  <div className="space-y-1.5 text-xs text-[var(--satark-ink)]">
                    <h4 className="font-bold text-sm sm:text-base text-[var(--satark-danger)]">
                      The claimed authority and payment beneficiary do not match.
                    </h4>
                    <p className="font-bold text-xs sm:text-sm text-[var(--satark-ink)]">
                      High risk — pause before paying.
                    </p>
                    <div className="p-3 rounded-lg bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)] space-y-1 text-xs">
                      <p className="font-semibold text-[var(--satark-ink)]">
                        Protective Evidence Rule:
                      </p>
                      <p className="text-[var(--satark-ink-secondary)] leading-relaxed">
                        In India, no police department, CBI, ED, court, or statutory cyber cell
                        collects security bonds, bail, or fines via personal individual UPI handles
                        or Google Pay accounts.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--satark-ink-muted)] pt-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-[var(--satark-caution-amber)] shrink-0" />
                      <span>
                        Protective intelligence assessment based strictly on verifiable evidence
                        inconsistencies.
                      </span>
                    </div>
                  </div>
                </div>
              </PaperSurface>
            </div>
          )}

          {/* Stepper Navigation Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              {canGoPrev && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={prevStage}
                  aria-label="Previous contradiction stage"
                  icon={<ChevronLeft className="w-4 h-4" />}
                >
                  Previous
                </Button>
              )}
              {canGoNext && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={nextStage}
                  aria-label="Next contradiction stage"
                  icon={<ChevronRight className="w-4 h-4 text-white" />}
                >
                  Next
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={showCompleteComparison}
                aria-label="Show full side-by-side comparison"
                icon={<Layers className="w-3.5 h-3.5" />}
              >
                Show complete comparison
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={replay}
                aria-label="Replay reveal sequence from stage 1"
                icon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Replay sequence
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={reset}
                aria-label="Reset contradiction view"
              >
                Reset
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* State 3: Full Complete Comparison Expanded View */}
      {isRevealed && isCompleteComparison && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Side-by-Side Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Column 1: Claimed Authority */}
            <PaperSurface
              variant="sheet"
              padding="lg"
              className="bg-white border-2 border-[var(--satark-border)] space-y-3 relative"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[var(--satark-border-subtle)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--satark-ink)]">
                  <Building className="w-4 h-4 text-[var(--satark-trust-blue)]" />
                  <span>1. Claimed Authority</span>
                </div>
                <Badge variant="default" size="sm">
                  WhatsApp &amp; Notice
                </Badge>
              </div>

              <div className="space-y-2">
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
                <button
                  onClick={() => onNavigateToSource?.(evidenceIds.whatsappId, 'claimedAgency')}
                  className="text-xs font-mono text-[var(--satark-trust-blue)] hover:underline flex items-center gap-1 pt-1 cursor-pointer"
                >
                  <span>Inspect WhatsApp source</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </PaperSurface>

            {/* Column 2: Decoded Beneficiary */}
            <PaperSurface
              variant="sheet"
              padding="lg"
              className="bg-[var(--satark-signal-orange-light)]/30 border-2 border-[var(--satark-signal-orange)] space-y-3 relative"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[var(--satark-signal-orange-border)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--satark-signal-orange)]">
                  <UserCheck className="w-4 h-4" />
                  <span>2. Actual Decoded Beneficiary</span>
                </div>
                <Badge variant="signal" size="sm">
                  Decoded Payment QR
                </Badge>
              </div>

              <div className="space-y-2">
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
                <button
                  onClick={() => onNavigateToSource?.(evidenceIds.qrId, 'beneficiaryName')}
                  className="text-xs font-mono text-[var(--satark-signal-orange-dark)] hover:underline flex items-center gap-1 pt-1 cursor-pointer"
                >
                  <span>Inspect QR source</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </PaperSurface>
          </div>

          {/* Protective Evidence Rule & Safe Conclusion */}
          <PaperSurface
            variant="sheet"
            padding="lg"
            className="bg-white border-2 border-[var(--satark-danger)] shadow-sm space-y-3"
          >
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[var(--satark-danger)] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs text-[var(--satark-ink)]">
                <h4 className="font-bold text-sm sm:text-base text-[var(--satark-danger)]">
                  The claimed authority and payment beneficiary do not match.
                </h4>
                <p className="font-bold text-xs sm:text-sm text-[var(--satark-ink)]">
                  High risk — pause before paying.
                </p>
                <div className="p-3 rounded-lg bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)] space-y-1 text-xs">
                  <p className="font-semibold text-[var(--satark-ink)]">
                    Protective Evidence Rule:
                  </p>
                  <p className="text-[var(--satark-ink-secondary)] leading-relaxed">
                    In India, no police department, CBI, ED, court, or statutory cyber cell collects
                    security bonds, bail, or fines via personal individual UPI handles or Google Pay
                    accounts.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--satark-ink-muted)] pt-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-[var(--satark-caution-amber)] shrink-0" />
                  <span>
                    Protective intelligence assessment based strictly on verifiable evidence
                    inconsistencies.
                  </span>
                </div>
              </div>
            </div>
          </PaperSurface>

          {/* Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={replay}
              aria-label="Step-by-step interactive view"
              icon={<Sparkles className="w-3.5 h-3.5" />}
            >
              Step-by-step view
            </Button>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={replay}
                aria-label="Replay reveal sequence"
                icon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Replay sequence
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={reset}
                aria-label="Reset contradiction view"
              >
                Reset
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
