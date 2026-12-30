import React, { useRef, useEffect } from 'react';
import { MessageSquare, AlertTriangle, Sparkles } from 'lucide-react';
import { RichEvidenceItem } from '../../../demo/fixtures/digitalArrestCase.js';
import { PaperSurface } from '../../../../components/ui/PaperSurface.js';
import { Badge } from '../../../../components/ui/Badge.js';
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

  const isDemoItem = item.storagePath?.startsWith('demo/');

  return (
    <div className="space-y-4">
      {/* Evidence Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--satark-border)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#25D366]/12 border border-[#25D366]/30 flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4 text-[#1E9E50]" />
          </div>
          <div className="min-w-0">
            <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)] truncate">
              {item.title}
            </h3>
            <span className="font-mono text-[11px] text-[var(--satark-ink-muted)] block truncate">
              {item.details.sender ? `Source: ${item.details.sender}` : item.subtitle}
            </span>
          </div>
        </div>
        <Badge variant="signal" size="sm">
          Text Evidence
        </Badge>
      </div>

      {/* Return to Contradiction Navigation Bar */}
      {isHighlighted && onReturnToContradiction && (
        <div className="p-2.5 rounded-lg bg-[var(--satark-signal-orange-light)] border border-[var(--satark-signal-orange-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 font-mono text-[var(--satark-signal-orange-dark)]">
            <Sparkles className="w-4 h-4 text-[var(--satark-signal-orange)] shrink-0" />
            <span className="font-semibold">
              Linked Source Anchor:{' '}
              {isAgencyHighlighted ? 'Claimed Organization' : 'Payment Deadline'}
            </span>
          </div>
          <button
            type="button"
            onClick={onReturnToContradiction}
            className="px-2.5 py-1 rounded bg-white text-[var(--satark-ink)] border border-[var(--satark-border-strong)] hover:bg-[var(--satark-paper-muted)] font-mono text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            &larr; Return to Mismatch
          </button>
        </div>
      )}

      {/* Message Evidence Card */}
      <PaperSurface
        variant="sheet"
        padding="lg"
        className="bg-[var(--satark-paper-elevated)] space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--satark-ink-muted)]">
          <span className="font-semibold text-[var(--satark-ink)] truncate">
            {item.details.sender || item.originalName}
          </span>
          <span className="whitespace-nowrap">
            {isDemoItem ? 'Seeded Transcript · 10:42 AM' : 'Ingested Text Artifact'}
          </span>
        </div>

        {/* Message Bubble */}
        <div
          ref={targetRef}
          tabIndex={0}
          aria-label="WhatsApp message content"
          className={`p-4 rounded-xl bg-white border text-xs sm:text-sm text-[var(--satark-ink)] leading-relaxed space-y-2 transition-all ${
            isHighlighted
              ? 'border-2 border-[var(--satark-signal-orange)] bg-[var(--satark-signal-orange-light)]/20'
              : 'border-[var(--satark-border)]'
          }`}
        >
          <p className="whitespace-pre-wrap font-sans text-xs sm:text-sm">
            {item.details.documentText || 'Instant message content received.'}
          </p>
        </div>

        {/* Extracted Facts Footnote */}
        <div className="pt-2 border-t border-[var(--satark-border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div
            className={`p-3 rounded-lg bg-white border space-y-1 transition-all ${
              isAgencyHighlighted
                ? 'border-2 border-[var(--satark-signal-orange)] bg-[var(--satark-signal-orange-light)]/35'
                : 'border-[var(--satark-border-subtle)]'
            }`}
          >
            <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)] block">
              Claimed Organization
            </span>
            <p className="font-semibold text-[var(--satark-ink)] break-words">
              {item.details.claimedAgency || 'Not Extracted'}
            </p>
          </div>
          <div
            className={`p-3 rounded-lg bg-white border space-y-1 transition-all ${
              isDeadlineHighlighted
                ? 'border-2 border-[var(--satark-signal-orange)] bg-[var(--satark-signal-orange-light)]/35'
                : 'border-[var(--satark-border-subtle)]'
            }`}
          >
            <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)] block">
              Demanded Amount / Deadline
            </span>
            <p className="font-mono font-bold text-[var(--satark-signal-orange-dark)]">
              {item.details.amount ? `₹${item.details.amount}` : 'Not Specified'}
            </p>
          </div>
        </div>
      </PaperSurface>

      {/* Observation Insight */}
      {(isDemoItem || item.details.claimedAgency) && (
        <div className="p-3.5 rounded-lg bg-[var(--satark-caution-amber-light)] border border-[var(--satark-caution-amber-border)] flex items-start gap-2.5 text-xs text-[var(--satark-ink)]">
          <AlertTriangle className="w-4 h-4 text-[var(--satark-caution-amber)] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Psychological Pattern:</strong> Urgency deadlines and artificial legal threats
            (&ldquo;Digital Arrest&rdquo;, instant clearance bonds) are engineered to manufacture
            panic before you can verify claims offline.
          </p>
        </div>
      )}
    </div>
  );
};
