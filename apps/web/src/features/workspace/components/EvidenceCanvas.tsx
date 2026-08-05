import React from 'react';
import { RichEvidenceItem } from '../../demo/fixtures/digitalArrestCase';
import { MessageEvidenceView } from './viewers/MessageEvidenceView';
import { AudioEvidenceView } from './viewers/AudioEvidenceView';
import { DocumentEvidenceView } from './viewers/DocumentEvidenceView';
import { PaymentEvidenceView } from './viewers/PaymentEvidenceView';
import { MismatchComparison } from './MismatchComparison';

interface EvidenceCanvasProps {
  selectedItem: RichEvidenceItem;
  showMismatchOnly?: boolean;
}

export const EvidenceCanvas: React.FC<EvidenceCanvasProps> = ({
  selectedItem,
  showMismatchOnly = false,
}) => {
  const renderViewer = () => {
    switch (selectedItem.kind) {
      case 'text':
        return <MessageEvidenceView item={selectedItem} />;
      case 'audio':
        return <AudioEvidenceView item={selectedItem} />;
      case 'pdf':
        return <DocumentEvidenceView item={selectedItem} />;
      case 'qr':
        return <PaymentEvidenceView item={selectedItem} />;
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
        <MismatchComparison />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Active Evidence Viewer */}
      {renderViewer()}

      {/* Embedded Mismatch Comparison */}
      <div className="pt-6 border-t border-[var(--satark-border)]">
        <MismatchComparison />
      </div>
    </div>
  );
};
