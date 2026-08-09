import React from 'react';
import { RichEvidenceItem } from '../../demo/fixtures/digitalArrestCase';
import { MessageEvidenceView } from './viewers/MessageEvidenceView';
import { AudioEvidenceView } from './viewers/AudioEvidenceView';
import { DocumentEvidenceView } from './viewers/DocumentEvidenceView';
import { PaymentEvidenceView } from './viewers/PaymentEvidenceView';
import { MismatchComparison } from './MismatchComparison';
import { EvidenceFieldAnchor, Contradiction } from '@satark/contracts';

interface EvidenceCanvasProps {
  selectedItem: RichEvidenceItem;
  showMismatchOnly?: boolean | undefined;
  highlightedAnchor?: EvidenceFieldAnchor | null | undefined;
  onNavigateToSource?:
    ((evidenceId: string, fieldAnchor?: EvidenceFieldAnchor | undefined) => void) | undefined;
  onReturnToContradiction?: (() => void) | undefined;
  evidenceIds?:
    | {
        whatsappId: string;
        audioId: string;
        noticeId: string;
        qrId: string;
      }
    | undefined;
  contradictions?: Contradiction[];
}

export const EvidenceCanvas: React.FC<EvidenceCanvasProps> = ({
  selectedItem,
  showMismatchOnly = false,
  highlightedAnchor = null,
  onNavigateToSource,
  onReturnToContradiction,
  evidenceIds,
  contradictions = [],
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
      default:
        return (
          <div className="p-8 text-center text-xs font-mono text-[var(--satark-ink-muted)]">
            Unsupported evidence viewer
          </div>
        );
    }
  };

  if (showMismatchOnly) {
    return (
      <div className="space-y-6">
        {contradictions.length > 0 ? (
          <MismatchComparison 
            onNavigateToSource={onNavigateToSource} 
            evidenceIds={evidenceIds} 
            contradiction={contradictions[0]} 
          />
        ) : (
          <div className="p-8 text-center text-sm text-[var(--satark-ink-muted)]">
            No contradictions detected.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Active Evidence Viewer */}
      {renderViewer()}

      {/* Embedded Mismatch Comparison */}
      {contradictions.length > 0 && (
        <div className="pt-6 border-t border-[var(--satark-border)]">
          <MismatchComparison 
            onNavigateToSource={onNavigateToSource} 
            evidenceIds={evidenceIds} 
            contradiction={contradictions[0]} 
          />
        </div>
      )}
    </div>
  );
};
