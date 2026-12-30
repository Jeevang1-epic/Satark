import React from 'react';
import { RichEvidenceItem } from '../../demo/fixtures/digitalArrestCase.js';
import { MessageEvidenceView } from './viewers/MessageEvidenceView.js';
import { AudioEvidenceView } from './viewers/AudioEvidenceView.js';
import { DocumentEvidenceView } from './viewers/DocumentEvidenceView.js';
import { PaymentEvidenceView } from './viewers/PaymentEvidenceView.js';
import { ImageEvidenceView } from './viewers/ImageEvidenceView.js';
import { MismatchComparison } from './MismatchComparison.js';
import { EvidenceFieldAnchor, Contradiction } from '@satark/contracts';

interface EvidenceCanvasProps {
  selectedItem: RichEvidenceItem;
  allItems?: RichEvidenceItem[] | undefined;
  showMismatchOnly?: boolean | undefined;
  highlightedAnchor?: EvidenceFieldAnchor | null | undefined;
  onNavigateToSource?:
    | ((evidenceId: string, fieldAnchor?: EvidenceFieldAnchor | undefined) => void)
    | undefined;
  onReturnToContradiction?: (() => void) | undefined;
  evidenceIds?:
    | {
        whatsappId: string;
        audioId: string;
        noticeId: string;
        qrId: string;
        imageId?: string | undefined;
      }
    | undefined;
  contradictions?: Contradiction[];
  resetKey?: number | undefined;
}

export const EvidenceCanvas: React.FC<EvidenceCanvasProps> = ({
  selectedItem,
  allItems,
  showMismatchOnly = false,
  highlightedAnchor = null,
  onNavigateToSource,
  onReturnToContradiction,
  evidenceIds,
  contradictions = [],
  resetKey = 0,
}) => {
  const renderViewer = () => {
    switch (selectedItem.kind) {
      case 'text':
        return (
          <MessageEvidenceView
            item={selectedItem}
            highlightedAnchor={highlightedAnchor}
            onReturnToContradiction={onReturnToContradiction}
          />
        );
      case 'audio':
        return (
          <AudioEvidenceView
            item={selectedItem}
            isFieldHighlighted={Boolean(highlightedAnchor === 'audioCoercion')}
            onReturnToContradiction={onReturnToContradiction}
          />
        );
      case 'pdf':
        return (
          <DocumentEvidenceView
            item={selectedItem}
            highlightedAnchor={highlightedAnchor}
            onReturnToContradiction={onReturnToContradiction}
          />
        );
      case 'qr':
        return (
          <PaymentEvidenceView
            item={selectedItem}
            highlightedAnchor={highlightedAnchor}
            onReturnToContradiction={onReturnToContradiction}
          />
        );
      case 'image':
        return (
          <ImageEvidenceView
            item={selectedItem}
            highlightedAnchor={highlightedAnchor}
            onReturnToContradiction={onReturnToContradiction}
          />
        );
      default:
        return (
          <div className="p-8 text-center text-xs font-mono text-[var(--satark-ink-muted)] bg-white rounded-xl border border-[var(--satark-border)]">
            Evidence item registered ({selectedItem.mimeType}).
          </div>
        );
    }
  };

  if (showMismatchOnly) {
    return (
      <div className="space-y-6">
        {contradictions.length > 0 ? (
          <MismatchComparison
            key={resetKey}
            onNavigateToSource={onNavigateToSource}
            evidenceIds={evidenceIds}
            evidenceItems={allItems}
            contradiction={contradictions[0]}
          />
        ) : (
          <div className="p-8 text-center text-sm text-[var(--satark-ink-muted)] bg-white rounded-xl border border-[var(--satark-border)]">
            No cross-modal contradictions detected across the current evidence items.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8 min-w-0">
      {/* Active Evidence Viewer */}
      {renderViewer()}

      {/* Embedded Mismatch Comparison */}
      {contradictions.length > 0 && (
        <div className="pt-6 border-t border-[var(--satark-border)]">
          <MismatchComparison
            key={resetKey}
            onNavigateToSource={onNavigateToSource}
            evidenceIds={evidenceIds}
            evidenceItems={allItems}
            contradiction={contradictions[0]}
          />
        </div>
      )}
    </div>
  );
};
