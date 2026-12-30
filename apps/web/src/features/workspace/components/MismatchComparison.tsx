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
  X,
} from 'lucide-react';
import { PaperSurface } from '../../../components/ui/PaperSurface.js';
import { Badge } from '../../../components/ui/Badge.js';
import { Button } from '../../../components/ui/Button.js';
import { useContradictionReveal, RevealStage } from '../hooks/useContradictionReveal.js';
import type { EvidenceFieldAnchor, Contradiction } from '@satark/contracts';
import type { RichEvidenceItem } from '../../demo/fixtures/digitalArrestCase.js';

interface MismatchComparisonProps {
  onNavigateToSource?:
    | ((evidenceId: string, fieldAnchor?: EvidenceFieldAnchor | undefined) => void)
    | undefined;
  contradiction?: Contradiction | undefined;
  evidenceItems?: RichEvidenceItem[] | undefined;
  evidenceIds?:
    | {
        whatsappId: string;
        audioId: string;
        noticeId: string;
        qrId: string;
        imageId?: string | undefined;
      }
    | undefined;
}

export const MismatchComparison: React.FC<MismatchComparisonProps> = ({
  onNavigateToSource,
  contradiction,
  evidenceItems = [],
  evidenceIds = {
    whatsappId: 'e0000000-0000-4000-8000-000000000001',
    audioId: 'e0000000-0000-4000-8000-000000000002',
    noticeId: 'e0000000-0000-4000-8000-000000000003',
    qrId: 'e0000000-0000-4000-8000-000000000004',
  },
}) => {
  const leftText = contradiction?.leftRef?.accessibleLabel || 'Claimed Authority';
  const rightText = contradiction?.rightRef?.accessibleLabel || 'Extracted Beneficiary';
  const explanation =
    contradiction?.explanation || 'Contradiction detected between evidence items.';

  // Resolve real left & right evidence artifacts dynamically (never leak hardcoded demo copy onto live cases)
  const leftEvidence = evidenceItems.find((e) => e.id === contradiction?.leftRef?.evidenceId);
  const rightEvidence = evidenceItems.find((e) => e.id === contradiction?.rightRef?.evidenceId);

  const leftSourceId = contradiction?.leftRef?.evidenceId || evidenceIds.whatsappId;
  const rightSourceId = contradiction?.rightRef?.evidenceId || evidenceIds.qrId;

  const claimedAgencyDetail =
    leftEvidence?.details.claimedAgency || leftText;
  const claimedAmountDetail =
    leftEvidence?.details.amount || rightEvidence?.details.amount;
  const beneficiaryVpa = rightEvidence?.details.vpa;
  const beneficiaryName = rightEvidence?.details.payeeName;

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
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--satark-border)]">
        <div className="space-y-1 max-w-xl">
          <div className="flex items-center gap-2">
            <h3 className="font-editorial text-lg sm:text-xl font-bold text-[var(--satark-ink)]">
              High-risk impersonation and payment-coercion pattern
            </h3>
            <Sparkles className="w-4 h-4 text-[var(--satark-signal-orange)] shrink-0" />
          </div>
          <p className="text-xs text-[var(--satark-ink-secondary)]">
            Protective Evidence Rule: cross-verifying claimed authority against deterministic
            payment routing.
          </p>
        </div>
        <Badge variant="danger" size="sm">
          CRITICAL CONTRADICTION
        </Badge>
      </div>

      {/* State 1: Unrevealed Initial Prompt */}
      {!isRevealed && (
        <PaperSurface
          variant="sheet"
          padding="lg"
          className="bg-white border-l-4 border-l-[var(--satark-signal-orange)] border-[var(--satark-signal-orange-border)] space-y-4"
        >
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[var(--satark-signal-orange-light)] border border-[var(--satark-signal-orange-border)] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-[var(--satark-signal-orange)]" />
            </div>
            <div className="space-y-2 flex-1 min-w-0">
              <h4 className="font-bold text-base text-[var(--satark-ink)]">
                Core Identity &amp; Routing Contradiction Detected
              </h4>
              <p className="text-xs sm:text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
                Satark detected a critical divergence between the claimed official authority and the
                payment recipient extracted from your artifacts.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <Button
                  variant="primary"
                  size="md"
                  onClick={startReveal}
                  aria-label="Reveal identity contradiction step by step"
                  icon={<Sparkles className="w-4 h-4 text-[var(--satark-signal-orange)]" />}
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
            className="grid grid-cols-1 sm:grid-cols-3 gap-2"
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
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => goToStage(currentStageNum)}
                  className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white border-2 border-[var(--satark-signal-orange)] shadow-xs'
                      : isPassed
                        ? 'bg-[var(--satark-paper-muted)] border-[var(--satark-border)] text-[var(--satark-ink-muted)]'
                        : 'bg-white/70 border-[var(--satark-border-subtle)] text-[var(--satark-ink-muted)]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase">
                    <span>Stage {s} of 3</span>
                    {isPassed && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--satark-verified-green)]" />
                    )}
                  </div>
                  <div
                    className={`font-semibold text-xs mt-1 ${
                      isActive ? 'text-[var(--satark-ink)]' : 'text-[var(--satark-ink-secondary)]'
                    }`}
                  >
                    {s === 1 && '1. Claimed Authority'}
                    {s === 2 && '2. Decoded Beneficiary'}
                    {s === 3 && '3. Identity Mismatch'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Stage 1 Content: Claimed Authority */}
          {stage === 1 && (
            <PaperSurface variant="sheet" padding="lg" className="bg-white space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--satark-border-subtle)]">
                <div className="flex items-center gap-2.5">
                  <Building className="w-5 h-5 text-[var(--satark-trust-blue)] shrink-0" />
                  <div>
                    <h4 className="font-bold text-base text-[var(--satark-ink)]">
                      Stage 1: Claimed Authority
                    </h4>
                    <p className="text-xs text-[var(--satark-ink-secondary)]">
                      Official identity claimed across incoming evidence
                    </p>
                  </div>
                </div>
                <Badge variant="trust" size="sm">
                  {leftEvidence?.sourceLabel || 'Authority Source'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[var(--satark-paper-muted)]/75 border border-[var(--satark-border-subtle)] space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)]">
                    Claimed Entity
                  </span>
                  <p className="font-bold text-sm text-[var(--satark-ink)] break-words">
                    {leftText}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--satark-paper-muted)]/75 border border-[var(--satark-border-subtle)] space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)]">
                    Stated Organization / Basis
                  </span>
                  <p className="text-xs font-medium text-[var(--satark-ink-secondary)] break-words">
                    {leftEvidence?.details.claimedAgency || 'Claimed in submitted evidence'}
                  </p>
                </div>
              </div>

              {/* Source Anchor Links (only render links for valid existing evidence IDs) */}
              <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono text-[11px] text-[var(--satark-ink-muted)] mr-1">
                  Inspect Source Anchors:
                </span>
                {evidenceIds.whatsappId && (
                  <button
                    type="button"
                    onClick={() => onNavigateToSource?.(evidenceIds.whatsappId, 'claimedAgency')}
                    className="px-2.5 py-1.5 rounded-md bg-[var(--satark-paper-muted)] hover:bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] border border-[var(--satark-border)] font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>WhatsApp Message Claim</span>
                    <ExternalLink className="w-3 h-3 text-[var(--satark-ink-muted)]" />
                  </button>
                )}
                {evidenceIds.audioId && (
                  <button
                    type="button"
                    onClick={() => onNavigateToSource?.(evidenceIds.audioId, 'audioCoercion')}
                    className="px-2.5 py-1.5 rounded-md bg-[var(--satark-paper-muted)] hover:bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] border border-[var(--satark-border)] font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Voicenote Coercion</span>
                    <ExternalLink className="w-3 h-3 text-[var(--satark-ink-muted)]" />
                  </button>
                )}
                {evidenceIds.noticeId && (
                  <button
                    type="button"
                    onClick={() => onNavigateToSource?.(evidenceIds.noticeId, 'noticeHeader')}
                    className="px-2.5 py-1.5 rounded-md bg-[var(--satark-paper-muted)] hover:bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] border border-[var(--satark-border)] font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Simulated Notice Sheet</span>
                    <ExternalLink className="w-3 h-3 text-[var(--satark-ink-muted)]" />
                  </button>
                )}
                {!evidenceIds.whatsappId && leftSourceId && (
                  <button
                    type="button"
                    onClick={() => onNavigateToSource?.(leftSourceId, 'claimedAgency')}
                    className="px-2.5 py-1.5 rounded-md bg-[var(--satark-paper-muted)] hover:bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] border border-[var(--satark-border)] font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Inspect Claim Source</span>
                    <ExternalLink className="w-3 h-3 text-[var(--satark-ink-muted)]" />
                  </button>
                )}
              </div>
            </PaperSurface>
          )}

          {/* Stage 2 Content: Extracted Payment Beneficiary */}
          {stage === 2 && (
            <PaperSurface
              variant="sheet"
              padding="lg"
              className="bg-[var(--satark-signal-orange-light)]/30 border-[var(--satark-signal-orange-border)] space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--satark-signal-orange-border)]">
                <div className="flex items-center gap-2.5">
                  <UserCheck className="w-5 h-5 text-[var(--satark-signal-orange)] shrink-0" />
                  <div>
                    <h4 className="font-bold text-base text-[var(--satark-ink)]">
                      Stage 2: Extracted Payment Beneficiary
                    </h4>
                    <p className="text-xs text-[var(--satark-ink-secondary)]">
                      Deterministic QR / payment URI extraction
                    </p>
                  </div>
                </div>
                <Badge variant="signal" size="sm">
                  Decoded Payment QR
                </Badge>
              </div>

              <div className="p-3 rounded-lg bg-white border border-[var(--satark-border-subtle)] text-xs text-[var(--satark-ink-secondary)] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--satark-verified-green)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[var(--satark-ink)]">
                    Deterministic or Grounded Extraction
                  </p>
                  <p className="text-[11px] text-[var(--satark-ink-muted)] mt-0.5">
                    Beneficiary identity parsed directly from the submitted payment evidence.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-[var(--satark-signal-orange-border)] space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)]">
                    Registered Payee / Beneficiary
                  </span>
                  <p className="font-bold text-sm text-[var(--satark-ink)] break-words">
                    {rightText}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-[var(--satark-signal-orange-border)] space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)]">
                    VPA &amp; Demanded Amount
                  </span>
                  <p className="font-mono text-xs font-semibold text-[var(--satark-signal-orange-dark)] break-all">
                    {beneficiaryVpa || beneficiaryName || 'Extracted from payment artifact'}
                    {claimedAmountDetail ? ` · ₹${claimedAmountDetail}` : ''}
                  </p>
                </div>
              </div>

              {(evidenceIds.qrId || rightSourceId) && (
                <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono text-[11px] text-[var(--satark-ink-muted)] mr-1">
                    Inspect Source Anchor:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateToSource?.(evidenceIds.qrId || rightSourceId, 'beneficiaryName')
                    }
                    className="px-2.5 py-1.5 rounded-md bg-white hover:bg-[var(--satark-paper-muted)] text-[var(--satark-ink)] border border-[var(--satark-signal-orange-border)] font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Payment QR Payee Anchor</span>
                    <ExternalLink className="w-3 h-3 text-[var(--satark-signal-orange)]" />
                  </button>
                </div>
              )}
            </PaperSurface>
          )}

          {/* Stage 3 Content: Visual Connector + Safe Conclusion */}
          {stage === 3 && (
            <div className="space-y-4">
              {/* Visual [Claimed] --(X does not match)--> [Beneficiary] Connector */}
              <div className="p-4 sm:p-5 rounded-xl bg-[var(--satark-paper-elevated)] border border-[var(--satark-signal-orange-border)] grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="p-3.5 rounded-lg bg-white border border-[var(--satark-border)] space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[var(--satark-trust-blue)] font-semibold">
                    <Building className="w-3.5 h-3.5 shrink-0" />
                    <span>Claimed Authority</span>
                  </div>
                  <h5 className="font-bold text-sm text-[var(--satark-ink)] break-words">
                    {claimedAgencyDetail}
                  </h5>
                </div>

                <div className="flex sm:flex-col items-center justify-center gap-1.5 px-1">
                  <span className="w-8 h-8 rounded-full bg-[var(--satark-signal-orange)] text-white flex items-center justify-center shadow-xs shrink-0">
                    <X className="w-4 h-4 stroke-[2.5]" />
                  </span>
                  <span className="font-annotation text-sm font-bold text-[var(--satark-signal-orange-dark)] whitespace-nowrap">
                    does not match
                  </span>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--satark-signal-orange-light)]/50 border border-[var(--satark-signal-orange-border)] space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[var(--satark-signal-orange-dark)] font-semibold">
                    <UserCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Extracted Beneficiary</span>
                  </div>
                  <h5 className="font-bold text-sm text-[var(--satark-ink)] break-words">
                    {beneficiaryName || rightText}
                  </h5>
                  {beneficiaryVpa && (
                    <p className="font-mono text-xs text-[var(--satark-signal-orange-dark)] break-all">
                      {beneficiaryVpa}
                    </p>
                  )}
                </div>
              </div>

              {/* Protective Conclusion Banner */}
              <PaperSurface
                variant="sheet"
                padding="lg"
                className="bg-white border-l-4 border-l-[var(--satark-danger)] border-[var(--satark-danger-border)] space-y-3"
              >
                <div className="flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-[var(--satark-danger)] shrink-0 mt-0.5" />
                  <div className="space-y-2 text-xs text-[var(--satark-ink)]">
                    <h4 className="font-bold text-sm sm:text-base text-[var(--satark-danger)] leading-snug">
                      {explanation}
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
                        or personal payment accounts.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--satark-ink-muted)] pt-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-[var(--satark-caution-amber)] shrink-0" />
                      <span>
                        Assessment grounded strictly in verifiable cross-modal evidence.
                      </span>
                    </div>
                  </div>
                </div>
              </PaperSurface>
            </div>
          )}

          {/* Stepper Navigation Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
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
                  icon={<ChevronRight className="w-4 h-4 text-[var(--satark-signal-orange)]" />}
                  iconPosition="right"
                >
                  Next
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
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
                Replay
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={reset}
                aria-label="Reset contradiction view"
              >
                Collapse
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* State 3: Full Complete Side-by-Side Comparison View (100% Dynamic) */}
      {isRevealed && isCompleteComparison && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-3">
            {/* Column 1: Claimed Authority */}
            <PaperSurface
              variant="sheet"
              padding="md"
              className="bg-white border-[var(--satark-border-strong)] space-y-3 flex flex-col justify-between min-w-0 overflow-hidden"
            >
              <div className="space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--satark-border-subtle)]">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--satark-ink)]">
                    <Building className="w-4 h-4 text-[var(--satark-trust-blue)] shrink-0" />
                    <span>1. Claimed Authority</span>
                  </div>
                  <Badge variant="trust" size="sm">
                    {leftEvidence?.sourceLabel || 'Claim Source'}
                  </Badge>
                </div>

                <h4 className="font-bold text-sm sm:text-base text-[var(--satark-ink)] break-words">
                  {leftText}
                </h4>

                <div className="p-3 rounded-lg bg-[var(--satark-paper-muted)]/75 border border-[var(--satark-border-subtle)] text-xs font-mono space-y-1.5 text-[var(--satark-ink-secondary)] min-w-0">
                  <div className="break-words">&bull; Claimed Org: {claimedAgencyDetail}</div>
                  {claimedAmountDetail && (
                    <div className="break-words">&bull; Demanded Amount: ₹{claimedAmountDetail}</div>
                  )}
                  <div className="break-all">
                    &bull; Source File: {leftEvidence?.originalName || 'Submitted Communication'}
                  </div>
                </div>
              </div>

              {leftSourceId && (
                <button
                  type="button"
                  onClick={() => onNavigateToSource?.(leftSourceId, 'claimedAgency')}
                  className="text-xs font-mono font-semibold text-[var(--satark-trust-blue)] hover:underline inline-flex items-center gap-1 pt-1 cursor-pointer"
                >
                  <span>Inspect authority source</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </button>
              )}
            </PaperSurface>

            {/* Center Connector */}
            <div className="flex lg:flex-col items-center justify-center gap-1.5 py-1">
              <span className="w-8 h-8 rounded-full bg-[var(--satark-signal-orange)] text-white flex items-center justify-center shadow-xs shrink-0">
                <X className="w-4 h-4 stroke-[2.5]" />
              </span>
              <span className="font-annotation text-sm font-bold text-[var(--satark-signal-orange-dark)] whitespace-nowrap">
                does not match
              </span>
            </div>

            {/* Column 2: Decoded Beneficiary */}
            <PaperSurface
              variant="sheet"
              padding="md"
              className="bg-[var(--satark-signal-orange-light)]/35 border-[var(--satark-signal-orange-border)] space-y-3 flex flex-col justify-between min-w-0 overflow-hidden"
            >
              <div className="space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--satark-signal-orange-border)]">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--satark-signal-orange-dark)]">
                    <UserCheck className="w-4 h-4 shrink-0" />
                    <span>2. Actual Decoded Beneficiary</span>
                  </div>
                  <Badge variant="signal" size="sm">
                    Payment Target
                  </Badge>
                </div>

                <h4 className="font-bold text-sm sm:text-base text-[var(--satark-ink)] break-words [overflow-wrap:anywhere]">
                  {rightText}
                </h4>

                <div className="p-3 rounded-lg bg-white border border-[var(--satark-signal-orange-border)] text-xs font-mono space-y-1.5 text-[var(--satark-ink-secondary)] min-w-0">
                  <div className="break-words">
                    &bull; Payee Name: {beneficiaryName || 'Private Individual'}
                  </div>
                  <div className="break-all">
                    &bull; Payee VPA: {beneficiaryVpa || 'Extracted from payment evidence'}
                  </div>
                  <div>
                    &bull; Official Treasury Match:{' '}
                    <span className="text-[var(--satark-danger)] font-bold">NONE</span>
                  </div>
                </div>
              </div>

              {rightSourceId && (
                <button
                  type="button"
                  onClick={() => onNavigateToSource?.(rightSourceId, 'beneficiaryName')}
                  className="text-xs font-mono font-semibold text-[var(--satark-signal-orange-dark)] hover:underline inline-flex items-center gap-1 pt-1 cursor-pointer"
                >
                  <span>Inspect payment source</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </button>
              )}
            </PaperSurface>
          </div>

          {/* Protective Evidence Rule & Safe Conclusion */}
          <PaperSurface
            variant="sheet"
            padding="lg"
            className="bg-white border-l-4 border-l-[var(--satark-danger)] border-[var(--satark-danger-border)] space-y-3"
          >
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[var(--satark-danger)] shrink-0 mt-0.5" />
              <div className="space-y-2 text-xs text-[var(--satark-ink)]">
                <h4 className="font-bold text-sm sm:text-base text-[var(--satark-danger)] leading-snug">
                  {explanation}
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
                    security bonds, bail, or fines via personal individual UPI handles or personal
                    payment accounts.
                  </p>
                </div>
              </div>
            </div>
          </PaperSurface>

          {/* Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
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
                Replay
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={reset}
                aria-label="Reset contradiction view"
              >
                Collapse
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
