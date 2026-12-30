import React, { useRef, useEffect } from 'react';
import { QrCode, AlertOctagon, CheckCircle2, User, Sparkles } from 'lucide-react';
import { RichEvidenceItem } from '../../../demo/fixtures/digitalArrestCase.js';
import { PaperSurface } from '../../../../components/ui/PaperSurface.js';
import { Badge } from '../../../../components/ui/Badge.js';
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

  const protocolRows = [
    {
      key: 'pa',
      label: 'Payee VPA (pa)',
      value: item.details.vpa || 'N/A',
      highlight: isBeneficiaryHighlighted,
      accent: true,
    },
    {
      key: 'pn',
      label: 'Payee Name (pn)',
      value: item.details.payeeName || 'N/A',
      highlight: isBeneficiaryHighlighted,
      accent: false,
    },
    {
      key: 'am',
      label: 'Demanded Amount (am)',
      value: item.details.amount ? `INR ${item.details.amount}` : 'N/A',
      highlight: isAmountHighlighted,
      accent: false,
    },
    {
      key: 'tn',
      label: 'Transaction Note (tn)',
      value: item.details.note || 'N/A',
      highlight: false,
      accent: false,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Evidence Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--satark-border)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[var(--satark-signal-orange-light)] border border-[var(--satark-signal-orange-border)] flex items-center justify-center shrink-0">
            <QrCode className="w-4 h-4 text-[var(--satark-signal-orange)]" />
          </div>
          <div className="min-w-0">
            <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)] truncate">
              {item.title}
            </h3>
            <span className="font-mono text-[11px] text-[var(--satark-ink-muted)] block truncate">
              Deterministic QR Decode &bull; Parsed UPI URI Parameters
            </span>
          </div>
        </div>
        <Badge variant="signal" size="sm">
          Payment Target
        </Badge>
      </div>

      {/* Return to Contradiction Navigation Bar */}
      {isHighlighted && onReturnToContradiction && (
        <div className="p-2.5 rounded-lg bg-[var(--satark-signal-orange-light)] border border-[var(--satark-signal-orange-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 font-mono text-[var(--satark-signal-orange-dark)]">
            <Sparkles className="w-4 h-4 text-[var(--satark-signal-orange)] shrink-0" />
            <span className="font-semibold">
              Linked Source Anchor:{' '}
              {isBeneficiaryHighlighted ? 'Decoded Payee VPA & Name' : 'Demanded Amount'}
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

      {/* Decoded QR Card */}
      <PaperSurface
        variant="sheet"
        padding="lg"
        className="bg-[var(--satark-paper-elevated)] space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          {/* QR Visual (Actual uploaded QR image or crisp placeholder) */}
          <div className="sm:col-span-4 flex justify-center">
            <div className="p-3.5 bg-white rounded-xl border border-[var(--satark-border-strong)] shadow-xs text-center space-y-2 w-full max-w-[180px]">
              {item.previewUrl ? (
                <img
                  src={item.previewUrl}
                  alt={`Payment QR code: ${item.title}`}
                  className="w-32 h-32 mx-auto object-contain rounded border border-[var(--satark-border-subtle)]"
                />
              ) : (
                <div className="w-32 h-32 mx-auto bg-[var(--satark-paper-muted)] rounded-lg flex flex-col items-center justify-center p-2 border border-[var(--satark-border)]">
                  <QrCode className="w-20 h-20 text-[var(--satark-ink)]" />
                  <span className="text-[10px] font-mono text-[var(--satark-ink-muted)] mt-1">
                    QR Payload
                  </span>
                </div>
              )}
              <span className="block text-xs font-mono font-bold text-[var(--satark-signal-orange-dark)] tabular-nums">
                {item.details.amount ? `₹${item.details.amount}` : 'Amount Unspecified'}
              </span>
            </div>
          </div>

          {/* Payee Details Panel */}
          <div className="sm:col-span-8 space-y-3 min-w-0">
            <div
              ref={targetRef}
              tabIndex={0}
              aria-label="Registered UPI beneficiary details"
              className={`p-4 rounded-xl bg-white border space-y-2.5 transition-all ${
                isBeneficiaryHighlighted
                  ? 'border-2 border-[var(--satark-signal-orange)] bg-[var(--satark-signal-orange-light)]/20'
                  : 'border-[var(--satark-border)]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--satark-ink)]">
                  <User className="w-4 h-4 text-[var(--satark-signal-orange)] shrink-0" />
                  <span>Registered UPI Beneficiary</span>
                </div>
                <Badge variant="signal" size="sm">
                  UPI Beneficiary
                </Badge>
              </div>

              <div className="bg-[var(--satark-signal-orange-light)]/50 p-3 rounded-lg border border-[var(--satark-signal-orange-border)] space-y-1">
                <p className="text-xs sm:text-sm font-bold text-[var(--satark-signal-orange-dark)] font-mono break-all">
                  {item.details.vpa || item.details.decodedUpiUri || 'No VPA / Payload Extracted'}
                </p>
                <p className="text-xs text-[var(--satark-ink)] font-semibold">
                  Payee Name: {item.details.payeeName || 'Not Specified'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--satark-verified-green)]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Decoded deterministically via standard UPI URI parser</span>
            </div>
          </div>
        </div>

        {/* Clean Non-Clipping Protocol Parameters Ledger */}
        <div className="space-y-2">
          <span className="font-mono text-xs font-bold text-[var(--satark-ink)] block">
            Decoded Protocol Parameters
          </span>
          <div className="rounded-lg border border-[var(--satark-border)] bg-white overflow-hidden">
            <dl className="divide-y divide-[var(--satark-border-subtle)] text-xs font-mono">
              {protocolRows.map((row) => (
                <div
                  key={row.key}
                  className={`grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3 px-3.5 py-2.5 ${
                    row.highlight ? 'bg-[var(--satark-signal-orange-light)]/40 font-bold' : ''
                  }`}
                >
                  <dt className="sm:col-span-5 text-[var(--satark-ink-muted)] font-semibold">
                    {row.label}
                  </dt>
                  <dd
                    className={`sm:col-span-7 break-all ${
                      row.accent
                        ? 'text-[var(--satark-signal-orange-dark)] font-bold'
                        : 'text-[var(--satark-ink)] font-semibold'
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </PaperSurface>

      {/* Observation Insight */}
      <div className="p-3.5 rounded-lg bg-[var(--satark-signal-orange-light)] border border-[var(--satark-signal-orange-border)] flex items-start gap-2.5 text-xs text-[var(--satark-ink)]">
        <AlertOctagon className="w-4 h-4 text-[var(--satark-signal-orange)] shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold text-[var(--satark-signal-orange-dark)]">
            Key Financial Route Inspection:
          </p>
          <p className="leading-relaxed">
            Payment routes to{' '}
            <strong className="font-mono break-all">
              {item.details.vpa || 'extracted beneficiary'}
            </strong>
            . Government agencies and cyber police never receive bond deposits on private individual
            UPI handles.
          </p>
        </div>
      </div>
    </div>
  );
};
