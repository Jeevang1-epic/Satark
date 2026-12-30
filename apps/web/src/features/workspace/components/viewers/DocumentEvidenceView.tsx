import React, { useRef, useEffect } from 'react';
import { FileText, ShieldX, Stamp, Sparkles, ExternalLink } from 'lucide-react';
import { RichEvidenceItem } from '../../../demo/fixtures/digitalArrestCase.js';
import { PaperSurface } from '../../../../components/ui/PaperSurface.js';
import { Badge } from '../../../../components/ui/Badge.js';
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

  const isDemoItem = item.storagePath?.startsWith('demo/');

  return (
    <div className="space-y-4">
      {/* Evidence Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--satark-border)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[var(--satark-trust-blue-light)] border border-[var(--satark-trust-blue-border)] flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 text-[var(--satark-trust-blue)]" />
          </div>
          <div className="min-w-0">
            <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)] truncate">
              {item.title}
            </h3>
            <span className="font-mono text-[11px] text-[var(--satark-ink-muted)] block truncate">
              {item.subtitle} &bull; {isDemoItem ? 'Demo SHA-256' : 'SHA-256'}:{' '}
              {item.sha256.slice(0, 14)}&hellip;
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {item.previewUrl && (
            <a
              href={item.previewUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--satark-border-strong)] bg-white text-xs font-mono text-[var(--satark-trust-blue)] hover:bg-[var(--satark-paper-muted)] whitespace-nowrap"
            >
              <span>Open PDF</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <Badge variant="caution" size="sm">
            {isDemoItem ? 'Unverified Seal' : 'PDF Artifact'}
          </Badge>
        </div>
      </div>

      {/* Return to Contradiction Navigation Bar */}
      {isHighlighted && onReturnToContradiction && (
        <div className="p-2.5 rounded-lg bg-[var(--satark-signal-orange-light)] border border-[var(--satark-signal-orange-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 font-mono text-[var(--satark-signal-orange-dark)]">
            <Sparkles className="w-4 h-4 text-[var(--satark-signal-orange)] shrink-0" />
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
            type="button"
            onClick={onReturnToContradiction}
            className="px-2.5 py-1 rounded bg-white text-[var(--satark-ink)] border border-[var(--satark-border-strong)] hover:bg-[var(--satark-paper-muted)] font-mono text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            &larr; Return to Mismatch
          </button>
        </div>
      )}

      {/* Document Sheet */}
      <PaperSurface
        variant="sheet"
        padding="xl"
        className="bg-white border border-[var(--satark-border-strong)] relative font-serif text-[var(--satark-ink)] space-y-6"
      >
        <div
          ref={isHeaderHighlighted ? targetRef : undefined}
          tabIndex={isHeaderHighlighted ? 0 : undefined}
          className={`text-center space-y-1.5 pb-4 border-b-2 border-double border-[var(--satark-ink)] transition-all ${
            isHeaderHighlighted
              ? 'bg-[var(--satark-signal-orange-light)]/25 p-3 rounded-lg border-2 border-[var(--satark-signal-orange)]'
              : ''
          }`}
        >
          <div className="flex justify-center mb-1">
            <div className="w-11 h-11 rounded-full border-2 border-[var(--satark-ink)] flex items-center justify-center font-mono font-bold text-[10px] uppercase tracking-tight">
              SEAL
            </div>
          </div>
          <h4 className="font-bold text-base sm:text-lg uppercase tracking-wider">
            {item.details.claimedAgency || 'Claimed Authority / Document Header'}
          </h4>
          <p className="text-[11px] font-mono uppercase tracking-widest text-[var(--satark-ink-muted)]">
            Official Communication Artifact
          </p>
          <div className="text-[11px] font-mono text-[var(--satark-ink-secondary)] pt-0.5 break-all">
            File: {item.originalName}
          </div>
        </div>

        <div
          ref={isOrderHighlighted ? targetRef : undefined}
          tabIndex={isOrderHighlighted ? 0 : undefined}
          className={`space-y-3 text-xs sm:text-sm leading-relaxed font-sans text-[var(--satark-ink-secondary)] transition-all ${
            isOrderHighlighted
              ? 'bg-[var(--satark-signal-orange-light)]/25 p-3 rounded-lg border-2 border-[var(--satark-signal-orange)]'
              : ''
          }`}
        >
          <p className="whitespace-pre-wrap">
            {item.details.documentText ||
              'PDF/Document evidence item registered. Extracted findings and contradictions are cross-referenced below.'}
          </p>
        </div>

        <div
          ref={isSealHighlighted ? targetRef : undefined}
          tabIndex={isSealHighlighted ? 0 : undefined}
          className={`pt-4 border-t border-[var(--satark-border-subtle)] flex flex-wrap items-center justify-between gap-2 transition-all ${
            isSealHighlighted
              ? 'bg-[var(--satark-danger-light)] p-2.5 rounded border-2 border-[var(--satark-danger)]'
              : ''
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--satark-danger)]">
            <Stamp className="w-4 h-4 shrink-0" />
            <span>
              Seal Status: {item.details.sealStatus || 'Unverified External Document Origin'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-[var(--satark-ink-muted)] whitespace-nowrap shrink-0">
            Page 1 of {item.details.documentPages || 1}
          </span>
        </div>
      </PaperSurface>

      {/* Legal Reality Check (contextual) */}
      {(isDemoItem || (item.details.documentText || '').toLowerCase().includes('41a')) && (
        <div className="p-3.5 rounded-lg bg-[var(--satark-caution-amber-light)] border border-[var(--satark-caution-amber-border)] flex items-start gap-2.5 text-xs text-[var(--satark-ink)]">
          <ShieldX className="w-4 h-4 text-[var(--satark-caution-amber)] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Legal Reality Check:</strong> Section 41A CrPC specifies formal physical notice
            of appearance before an investigating officer. It never authorizes &ldquo;digital
            custody&rdquo; or instant bail transfers over chat.
          </p>
        </div>
      )}
    </div>
  );
};
