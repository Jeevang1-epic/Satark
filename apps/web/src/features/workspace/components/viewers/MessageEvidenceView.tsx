import React from 'react';
import { MessageSquare, AlertTriangle } from 'lucide-react';
import { RichEvidenceItem } from '../../../demo/fixtures/digitalArrestCase';
import { PaperSurface } from '../../../../components/ui/PaperSurface';
import { Badge } from '../../../../components/ui/Badge';

interface MessageEvidenceViewProps {
  item: RichEvidenceItem;
}

export const MessageEvidenceView: React.FC<MessageEvidenceViewProps> = ({ item }) => {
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
        <Badge variant="signal" size="sm">
          High Pressure
        </Badge>
      </div>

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
        <div className="p-4 rounded-xl bg-white border border-[#E5E0D4] shadow-xs text-xs sm:text-sm text-[var(--satark-ink)] leading-relaxed space-y-2">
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
          <div className="p-2.5 rounded bg-white border border-[var(--satark-border-subtle)] space-y-1">
            <span className="text-[10px] font-mono uppercase text-[var(--satark-ink-muted)]">
              Claimed Organization
            </span>
            <p className="font-semibold text-[var(--satark-ink)]">{item.details.claimedAgency}</p>
          </div>
          <div className="p-2.5 rounded bg-white border border-[var(--satark-border-subtle)] space-y-1">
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
