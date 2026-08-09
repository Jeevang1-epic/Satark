import React, { useRef, useEffect } from 'react';
import { QrCode, AlertOctagon, CheckCircle2, User, Sparkles } from 'lucide-react';
import { RichEvidenceItem } from '../../../demo/fixtures/digitalArrestCase';
import { PaperSurface } from '../../../../components/ui/PaperSurface';
import { Badge } from '../../../../components/ui/Badge';
import { EvidenceFieldAnchor } from '@satark/contracts';

interface PaymentEvidenceViewProps {
  item: RichEvidenceItem;
  highlightedAnchor?: EvidenceFieldAnchor | null | undefined;
  onReturnToContradiction?: (() => void) | undefined;
}

export const PaymentEvidenceView: React.FC<PaymentEvidenceViewProps> = ({
  item,
  highlightedAnchor,
  onReturnToContradiction,
}) => {
  const isBeneficiaryHighlighted =
    highlightedAnchor === 'beneficiaryName' || highlightedAnchor === 'vpa';
  const isAmountHighlighted = highlightedAnchor === 'paymentAmount';
  const isHighlighted = isBeneficiaryHighlighted || isAmountHighlighted;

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
          <QrCode className="w-5 h-5 text-[var(--satark-signal-orange)]" />
          <div>
            <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)]">
              {item.title}
            </h3>
            <span className="font-mono text-[11px] text-[var(--satark-ink-muted)]">
              Deterministic QR Decode &bull; Parsed URI Parameters
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="signal" size="sm">
            Critical Beneficiary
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
              {isBeneficiaryHighlighted ? 'Decoded Payee VPA & Name' : 'Demanded Amount'}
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

      {/* Decoded QR Card */}
      <PaperSurface
        variant="sheet"
        padding="lg"
        className="bg-[#FAF8F5] border border-[#E0D8C8] space-y-4"
      >
        {/* QR Visual & Core Payee Highlight */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Simulated QR Code Graphic */}
          <div className="md:col-span-4 flex justify-center">
            <div className="p-4 bg-white rounded-xl border-2 border-[var(--satark-border-strong)] shadow-sm text-center space-y-2">
              <div className="w-36 h-36 bg-[var(--satark-paper-muted)] rounded-lg flex flex-col items-center justify-center p-2 border border-[var(--satark-border)]">
                <QrCode className="w-24 h-24 text-[var(--satark-ink)]" />
                <span className="text-[10px] font-mono text-[var(--satark-ink-muted)]">
                  Scan Target
                </span>
              </div>
              <span className="inline-block text-[11px] font-mono font-bold text-[var(--satark-signal-orange)]">
                {item.details.amount ? `₹${item.details.amount}` : 'Amount Unspecified'}
              </span>
            </div>
          </div>

          {/* Payee Details Panel */}
          <div className="md:col-span-8 space-y-3">
            <div
              ref={targetRef}
              tabIndex={0}
              aria-label="Registered UPI beneficiary details"
              className={`p-3.5 rounded-xl bg-white border space-y-2 transition-all ${
                isBeneficiaryHighlighted
                  ? 'border-2 border-[var(--satark-signal-orange)] bg-[var(--satark-signal-orange-light)]/20 shadow-sm'
                  : 'border-[var(--satark-border-subtle)]'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--satark-ink)]">
                <User className="w-4 h-4 text-[var(--satark-signal-orange)]" />
                <span>Registered UPI Beneficiary</span>
              </div>

              <div className="bg-[var(--satark-signal-orange-light)]/40 p-3 rounded-lg border border-[var(--satark-signal-orange-border)] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--satark-signal-orange)] font-mono">
                    {item.details.vpa || item.details.decodedUpiUri || 'No VPA / Payload Extracted'}
                  </span>
                  <Badge variant="signal" size="sm">
                    UPI Beneficiary
                  </Badge>
                </div>
                <p className="text-xs text-[var(--satark-ink)] font-semibold">
                  Name: {item.details.payeeName || 'Not Specified'}
                </p>
                {item.details.vpa && (
                  <p className="text-[11px] text-[var(--satark-ink-secondary)]">
                    Handle: {item.details.vpa}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--satark-verified-green)]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Decoded deterministically via standard UPI URI parser</span>
            </div>
          </div>
        </div>

        {/* Deterministic Decoded Parameters Table */}
        <div className="space-y-2">
          <span className="font-mono text-xs font-bold text-[var(--satark-ink)]">
            Decoded Protocol Parameters
          </span>
          <div className="overflow-x-auto rounded-lg border border-[var(--satark-border-subtle)] bg-white text-xs font-mono">
            <table className="w-full text-left">
              <thead className="bg-[var(--satark-paper-muted)] text-[var(--satark-ink-secondary)] border-b border-[var(--satark-border-subtle)]">
                <tr>
                  <th className="py-2 px-3">Field</th>
                  <th className="py-2 px-3">Raw Parameter</th>
                  <th className="py-2 px-3">Parsed Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--satark-border-subtle)] text-[var(--satark-ink)]">
                <tr
                  className={
                    isBeneficiaryHighlighted
                      ? 'bg-[var(--satark-signal-orange-light)]/30 font-bold'
                      : ''
                  }
                >
                  <td className="py-2 px-3 font-semibold text-[var(--satark-ink-muted)]">
                    pa (Payee VPA)
                  </td>
                  <td className="py-2 px-3">{item.details.vpa || 'N/A'}</td>
                  <td className="py-2 px-3 text-[var(--satark-signal-orange)] font-bold">
                    {item.details.vpa || 'N/A'}
                  </td>
                </tr>
                <tr
                  className={
                    isBeneficiaryHighlighted
                      ? 'bg-[var(--satark-signal-orange-light)]/30 font-bold'
                      : ''
                  }
                >
                  <td className="py-2 px-3 font-semibold text-[var(--satark-ink-muted)]">
                    pn (Payee Name)
                  </td>
                  <td className="py-2 px-3">{item.details.payeeName || 'N/A'}</td>
                  <td className="py-2 px-3 font-bold">{item.details.payeeName || 'N/A'}</td>
                </tr>
                <tr
                  className={
                    isAmountHighlighted ? 'bg-[var(--satark-signal-orange-light)]/30 font-bold' : ''
                  }
                >
                  <td className="py-2 px-3 font-semibold text-[var(--satark-ink-muted)]">
                    am (Amount)
                  </td>
                  <td className="py-2 px-3">{item.details.amount || 'N/A'}</td>
                  <td className="py-2 px-3 font-bold">{item.details.amount ? `INR ${item.details.amount}` : 'N/A'}</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-[var(--satark-ink-muted)]">
                    tn (Transaction Note)
                  </td>
                  <td className="py-2 px-3">{item.details.note || 'N/A'}</td>
                  <td className="py-2 px-3">{item.details.note || 'N/A'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </PaperSurface>

      {/* Observation Insight */}
      <div className="p-3.5 rounded-lg bg-[var(--satark-signal-orange-light)] border-2 border-[var(--satark-signal-orange)] flex items-start gap-2.5 text-xs text-[var(--satark-ink)]">
        <AlertOctagon className="w-4 h-4 text-[var(--satark-signal-orange)] shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-[var(--satark-signal-orange)] mb-0.5">
            Key Financial Route Inspection:
          </p>
          <p>
            Payment handler routes to address (
            <strong className="underline">{item.details.vpa || 'Extracted VPA'}</strong>). Government agencies and
            cyber police never receive bond deposits on private individual handles.
          </p>
        </div>
      </div>
    </div>
  );
};
