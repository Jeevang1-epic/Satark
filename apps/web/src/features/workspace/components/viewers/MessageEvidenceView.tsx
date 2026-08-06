import React, { useRef, useEffect } from 'react';
import { MessageSquare, AlertTriangle, Sparkles } from 'lucide-react';
import { RichEvidenceItem } from '../../../demo/fixtures/digitalArrestCase';
import { PaperSurface } from '../../../../components/ui/PaperSurface';
import { Badge } from '../../../../components/ui/Badge';
import { EvidenceFieldAnchor } from '@satark/contracts';

interface MessageEvidenceViewProps {
  item: RichEvidenceItem;
  highlightedAnchor?: EvidenceFieldAnchor | null | undefined;
  onReturnToContradiction?: (() => void) | undefined;
}

export const MessageEvidenceView: React.FC<MessageEvidenceViewProps> = ({
  item,
  highlightedAnchor,
  onReturnToContradiction,
}) => {
  const isAgencyHighlighted = highlightedAnchor === 'claimedAgency';
  const isDeadlineHighlighted = highlightedAnchor === 'deadline';
  const isHighlighted = isAgencyHighlighted || isDeadlineHighlighted;

  const targetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isHighlighted && targetRef.current) {
      targetRef.current.focus();
      targetRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isHighlighted]);

  return (
    <div className="space-y-4">
      {/* Evidence Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--satark-border)]">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#25D366]" />
          <div>
            <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)]">
              {item.title}
            </h3>
            <span className="font-mono text-[11px] text-[var(--satark-ink-muted)]">
              Original Sender: {item.details.sender}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="signal" size="sm">
            High Pressure
          </Badge>
        </div>
      </div>

      {/* Return to Contradiction Navigation Bar (if highlighted) */}
      {isHighlighted && onReturnToContradiction && (
        <div className="p-2.5 rounded-lg bg-[var(--satark-signal-orange-light)] border border-[var(--satark-signal-orange-border)] flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-mono text-[var(--satark-signal-orange-dark)]">
            <Sparkles className="w-4 h-4 text-[var(--satark-signal-orange)]" />
            <span className="font-semibold">
              Linked Source Anchor:{' '}
              {isAgencyHighlighted ? 'Claimed Organization' : 'Payment Deadline'}
            </span>
          </div>
          <button
            onClick={onReturnToContradiction}
            className="px-2.5 py-1 rounded bg-white text-[var(--satark-ink)] border border-[var(--satark-border-strong)] hover:bg-[var(--satark-paper-muted)] font-mono text-[11px] font-semibold transition-colors cursor-pointer"
          >
            &larr; Return to Mismatch
          </button>
        </div>
      )}

      {/* WhatsApp Message Preview Card */}
      <PaperSurface
        variant="sheet"
        padding="lg"
        className="bg-[#FAF8F5] border border-[#E0D8C8] relative"
      >
        <div className="flex items-center justify-between mb-3 text-xs font-mono text-[var(--satark-ink-muted)]">
          <span className="font-semibold text-[var(--satark-ink)]">{item.details.sender}</span>
          <span>Today, 10:42 AM</span>
        </div>

        {/* Message Bubble */}
        <div
          ref={targetRef}
          tabIndex={0}
          aria-label="WhatsApp message content"
          className={`p-4 rounded-xl bg-white border text-xs sm:text-sm text-[var(--satark-ink)] leading-relaxed space-y-2 transition-all ${
            isHighlighted
              ? 'border-2 border-[var(--satark-signal-orange)] bg-[var(--satark-signal-orange-light)]/20 shadow-sm'
              : 'border-[#E5E0D4]'
          }`}
        >
          <p>
            <span className="paper-highlight font-bold text-[var(--satark-ink)]">
              FINAL WARNING: Case Ref #ND-4892/2026.
            </span>
          </p>
          <p>
            A Non-Bailable Arrest Warrant has been registered against your Aadhaar/PAN for financial
            irregularities. You are under immediate{' '}
            <span className="bg-[var(--satark-danger-light)] text-[var(--satark-danger)] font-bold px-1 rounded">
              Digital Arrest
            </span>
            .
          </p>
          <p>
            Settle verification security bond of{' '}
            <span className="bg-[var(--satark-caution-amber-light)] text-[var(--satark-caution-amber)] font-bold px-1 rounded">
              INR 18,500
            </span>{' '}
            before <span className="paper-highlight font-bold">11:30 AM</span> to initiate
            clearance, otherwise physical dispatch team will arrive.
          </p>
        </div>

        {/* Extracted Facts Footnote */}
        <div className="mt-4 pt-3 border-t border-[var(--satark-border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div
            className={`p-2.5 rounded bg-white border space-y-1 transition-all ${
              isAgencyHighlighted
                ? 'border-2 border-[var(--satark-signal-orange)] bg-[var(--satark-signal-orange-light)]/40'
                : 'border-[var(--satark-border-subtle)]'
            }`}
          >
            <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)]">
              Claimed Organization
            </span>
            <p className="font-semibold text-[var(--satark-ink)]">{item.details.claimedAgency}</p>
          </div>
          <div
            className={`p-2.5 rounded bg-white border space-y-1 transition-all ${
              isDeadlineHighlighted
                ? 'border-2 border-[var(--satark-signal-orange)] bg-[var(--satark-signal-orange-light)]/40'
                : 'border-[var(--satark-border-subtle)]'
            }`}
          >
            <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)]">
              Demanded Penalty
            </span>
            <p className="font-mono font-bold text-[var(--satark-signal-orange)]">
              ₹18,500.00 (Deadline: 11:30 AM)
            </p>
          </div>
        </div>
      </PaperSurface>

      {/* Observation Insight */}
      <div className="p-3.5 rounded-lg bg-[var(--satark-caution-amber-light)] border border-[var(--satark-caution-amber-border)] flex items-start gap-2.5 text-xs text-[var(--satark-ink)]">
        <AlertTriangle className="w-4 h-4 text-[var(--satark-caution-amber)] shrink-0 mt-0.5" />
        <p>
          <strong>Psychological Pattern:</strong> Text invokes artificial legal terminology
          ("Digital Arrest", "Section 41A bond") to engineer panic and block critical thinking.
        </p>
      </div>
    </div>
  );
};
