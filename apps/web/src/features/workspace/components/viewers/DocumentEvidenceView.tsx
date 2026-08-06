import React, { useRef, useEffect } from 'react';
import { FileText, ShieldX, Stamp, Sparkles } from 'lucide-react';
import { RichEvidenceItem } from '../../../demo/fixtures/digitalArrestCase';
import { PaperSurface } from '../../../../components/ui/PaperSurface';
import { Badge } from '../../../../components/ui/Badge';
import { EvidenceFieldAnchor } from '@satark/contracts';

interface DocumentEvidenceViewProps {
  item: RichEvidenceItem;
  highlightedAnchor?: EvidenceFieldAnchor | null | undefined;
  onReturnToContradiction?: (() => void) | undefined;
}

export const DocumentEvidenceView: React.FC<DocumentEvidenceViewProps> = ({
  item,
  highlightedAnchor,
  onReturnToContradiction,
}) => {
  const isHeaderHighlighted =
    highlightedAnchor === 'noticeHeader' || highlightedAnchor === 'claimedAgency';
  const isOrderHighlighted = highlightedAnchor === 'custodyOrder' || highlightedAnchor === 'amount';
  const isSealHighlighted = highlightedAnchor === 'sealStatus';
  const isHighlighted = isHeaderHighlighted || isOrderHighlighted || isSealHighlighted;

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
          <FileText className="w-5 h-5 text-[var(--satark-trust-blue)]" />
          <div>
            <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)]">
              {item.title}
            </h3>
            <span className="font-mono text-[11px] text-[var(--satark-ink-muted)]">
              {item.subtitle} &bull; Demo Hash: {item.sha256.slice(0, 16)}...
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="caution" size="sm">
            Unverified Seal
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
              {isHeaderHighlighted
                ? 'Official Header Claim'
                : isOrderHighlighted
                  ? 'Digital Custody Order'
                  : 'Seal Geometry Audit'}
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

      {/* Simulated Document Sheet */}
      <PaperSurface
        variant="sheet"
        padding="xl"
        className="bg-white border-2 border-[var(--satark-border-strong)] shadow-lg relative font-serif text-[var(--satark-ink)] space-y-6"
      >
        {/* Document Official Header */}
        <div
          ref={isHeaderHighlighted ? targetRef : undefined}
          tabIndex={isHeaderHighlighted ? 0 : undefined}
          className={`text-center space-y-1 pb-4 border-b-2 border-double border-[var(--satark-ink)] transition-all ${
            isHeaderHighlighted
              ? 'bg-[var(--satark-signal-orange-light)]/20 p-3 rounded-lg border-2 border-[var(--satark-signal-orange)]'
              : ''
          }`}
        >
          <div className="flex justify-center mb-1">
            <div className="w-12 h-12 rounded-full border-2 border-[var(--satark-ink)] flex items-center justify-center font-bold text-xs uppercase tracking-tighter">
              SEAL
            </div>
          </div>
          <h4 className="font-bold text-lg uppercase tracking-wider">
            National Security Services &amp; Central Cyber Cell
          </h4>
          <p className="text-xs uppercase tracking-widest text-[var(--satark-ink-muted)]">
            Enforcement &amp; Immediate Custody Directorate
          </p>
          <div className="text-[11px] font-mono font-normal pt-1">
            Order Ref: SEC41A-ATTACHMENT-2026/048
          </div>
        </div>

        {/* Notice Body */}
        <div
          ref={isOrderHighlighted ? targetRef : undefined}
          tabIndex={isOrderHighlighted ? 0 : undefined}
          className={`space-y-3 text-xs leading-relaxed font-sans text-[var(--satark-ink-secondary)] transition-all ${
            isOrderHighlighted
              ? 'bg-[var(--satark-signal-orange-light)]/20 p-3 rounded-lg border-2 border-[var(--satark-signal-orange)]'
              : ''
          }`}
        >
          <p className="font-bold text-[var(--satark-ink)] uppercase text-[11px]">
            NOTICE OF IMMEDIATE DIGITAL CUSTODY &amp; ACCOUNT ATTACHMENT
          </p>
          <p>
            Whereas credible intelligence indicates your telecom and banking credentials are linked
            to suspected illicit financial transactions under Investigation Docket #ND-4892.
          </p>
          <p>
            You are hereby placed under{' '}
            <span className="paper-highlight font-bold text-[var(--satark-ink)]">
              Digital Custody / Remote Detention
            </span>
            . All linked savings accounts are marked for attachment pending clearance verification.
          </p>
          <p className="p-3 bg-[var(--satark-paper-muted)] rounded border border-[var(--satark-border-subtle)] text-[11px] font-mono">
            <strong>ORDER:</strong> Remit statutory verification clearance deposit of{' '}
            <strong className="text-[var(--satark-signal-orange)]">
              ₹18,500/- (Eighteen Thousand Five Hundred Only)
            </strong>{' '}
            via the enclosed department QR code immediately.
          </p>
        </div>

        {/* Seal Stamp Audit */}
        <div
          ref={isSealHighlighted ? targetRef : undefined}
          tabIndex={isSealHighlighted ? 0 : undefined}
          className={`pt-4 border-t border-[var(--satark-border-subtle)] flex items-center justify-between transition-all ${
            isSealHighlighted
              ? 'bg-[var(--satark-danger-light)] p-2 rounded border-2 border-[var(--satark-danger)]'
              : ''
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--satark-danger)]">
            <Stamp className="w-4 h-4" />
            <span>Seal Status: Synthetic / Irregular Geometry</span>
          </div>
          <span className="font-mono text-[10px] text-[var(--satark-ink-muted)]">Page 1 of 1</span>
        </div>
      </PaperSurface>

      {/* Observation Insight */}
      <div className="p-3.5 rounded-lg bg-[var(--satark-caution-amber-light)] border border-[var(--satark-caution-amber-border)] flex items-start gap-2.5 text-xs text-[var(--satark-ink)]">
        <ShieldX className="w-4 h-4 text-[var(--satark-caution-amber)] shrink-0 mt-0.5" />
        <p>
          <strong>Legal Reality Check:</strong> Section 41A of CrPC specifies standard physical
          notice appearance before an investigating officer. It never authorizes "digital custody"
          or instant fee settlement over chat.
        </p>
      </div>
    </div>
  );
};
