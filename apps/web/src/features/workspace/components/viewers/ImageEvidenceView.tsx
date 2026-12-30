import React, { useRef, useEffect, useState } from 'react';
import { Image as ImageIcon, ZoomIn, ZoomOut, Sparkles, ShieldCheck } from 'lucide-react';
import { RichEvidenceItem } from '../../../demo/fixtures/digitalArrestCase.js';
import { PaperSurface } from '../../../../components/ui/PaperSurface.js';
import { Badge } from '../../../../components/ui/Badge.js';
import { EvidenceFieldAnchor } from '@satark/contracts';

interface ImageEvidenceViewProps {
  item: RichEvidenceItem;
  highlightedAnchor?: EvidenceFieldAnchor | null | undefined;
  onReturnToContradiction?: (() => void) | undefined;
}

export const ImageEvidenceView: React.FC<ImageEvidenceViewProps> = ({
  item,
  highlightedAnchor,
  onReturnToContradiction,
}) => {
  const [zoomed, setZoomed] = useState(false);
  const isHighlighted = Boolean(highlightedAnchor);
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
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--satark-border)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[var(--satark-trust-blue-light)] border border-[var(--satark-trust-blue-border)] flex items-center justify-center shrink-0">
            <ImageIcon className="w-4 h-4 text-[var(--satark-trust-blue)]" />
          </div>
          <div className="min-w-0">
            <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)] truncate">
              {item.title}
            </h3>
            <span className="font-mono text-[11px] text-[var(--satark-ink-muted)] block truncate">
              {item.subtitle} &bull; SHA-256: {item.sha256.slice(0, 14)}&hellip;
            </span>
          </div>
        </div>
        <Badge variant="trust" size="sm">
          Image Screenshot
        </Badge>
      </div>

      {/* Linked Source Anchor Return Banner */}
      {isHighlighted && onReturnToContradiction && (
        <div className="p-2.5 rounded-lg bg-[var(--satark-signal-orange-light)] border border-[var(--satark-signal-orange-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 font-mono text-[var(--satark-signal-orange-dark)]">
            <Sparkles className="w-4 h-4 text-[var(--satark-signal-orange)] shrink-0" />
            <span className="font-semibold">Linked Source Anchor: Visual Evidence Claim</span>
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

      {/* Visual Image Frame */}
      <PaperSurface
        variant="sheet"
        padding="lg"
        className="bg-[var(--satark-paper-elevated)] space-y-4"
      >
        <div
          ref={targetRef}
          tabIndex={0}
          className={`rounded-xl bg-white border overflow-hidden transition-all ${
            isHighlighted
              ? 'border-2 border-[var(--satark-signal-orange)]'
              : 'border-[var(--satark-border)]'
          }`}
        >
          {item.previewUrl ? (
            <div className="relative bg-[var(--satark-paper-muted)]/60 flex items-center justify-center p-3">
              <img
                src={item.previewUrl}
                alt={`Uploaded evidence screenshot: ${item.title}`}
                className={`rounded-lg border border-[var(--satark-border)] object-contain transition-all duration-200 ${
                  zoomed ? 'max-h-[780px] w-full' : 'max-h-[380px] w-auto'
                }`}
              />
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? 'Zoom out image preview' : 'Zoom in image preview'}
                className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--satark-ink)]/90 text-white text-xs font-mono hover:bg-[var(--satark-ink)] cursor-pointer shadow-sm"
              >
                {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                <span>{zoomed ? 'Fit' : 'Expand'}</span>
              </button>
            </div>
          ) : (
            <div className="p-8 text-center space-y-2 bg-[var(--satark-paper-muted)]/40">
              <ImageIcon className="w-10 h-10 text-[var(--satark-ink-muted)] mx-auto" />
              <p className="text-xs font-semibold text-[var(--satark-ink)]">
                Image artifact registered ({item.mimeType})
              </p>
              <p className="text-[11px] font-mono text-[var(--satark-ink-muted)]">
                Signed preview unavailable in this session; extracted observations are displayed
                below.
              </p>
            </div>
          )}
        </div>

        {/* Extracted Claims & OCR Observations */}
        <div className="p-4 rounded-xl bg-white border border-[var(--satark-border-subtle)] space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-[var(--satark-ink-muted)]">
            <span className="font-semibold text-[var(--satark-ink)]">
              Extracted Text &amp; Visual Claims
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--satark-verified-green)]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Checksum Verified</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--satark-ink-secondary)] leading-relaxed whitespace-pre-wrap">
            {item.details.documentText ||
              'No textual claims extracted from this image artifact. Inspect the visual image above directly.'}
          </p>
          {item.details.claimedAgency && (
            <div className="pt-2 border-t border-[var(--satark-border-subtle)] flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-[10px] uppercase text-[var(--satark-ink-muted)]">
                Claimed Organization:
              </span>
              <span className="font-semibold text-[var(--satark-ink)]">
                {item.details.claimedAgency}
              </span>
            </div>
          )}
        </div>
      </PaperSurface>
    </div>
  );
};
