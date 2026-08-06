import React from 'react';
import { QrCode, AlertOctagon, CheckCircle2, User } from 'lucide-react';
import { RichEvidenceItem } from '../../../demo/fixtures/digitalArrestCase';
import { PaperSurface } from '../../../../components/ui/PaperSurface';
import { Badge } from '../../../../components/ui/Badge';

interface PaymentEvidenceViewProps {
  item: RichEvidenceItem;
}

export const PaymentEvidenceView: React.FC<PaymentEvidenceViewProps> = ({ item }) => {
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
        <Badge variant="signal" size="sm">
          Critical Beneficiary
        </Badge>
      </div>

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
                ₹18,500.00
              </span>
            </div>
          </div>

          {/* Payee Details Panel */}
          <div className="md:col-span-8 space-y-3">
            <div className="p-3.5 rounded-xl bg-white border border-[var(--satark-border-subtle)] space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--satark-ink)]">
                <User className="w-4 h-4 text-[var(--satark-signal-orange)]" />
                <span>Registered UPI Beneficiary</span>
              </div>

              <div className="bg-[var(--satark-signal-orange-light)]/40 p-3 rounded-lg border border-[var(--satark-signal-orange-border)] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--satark-signal-orange)] font-mono">
                    {item.details.vpa}
                  </span>
                  <Badge variant="signal" size="sm">
                    Individual VPA
                  </Badge>
                </div>
                <p className="text-xs text-[var(--satark-ink)] font-semibold">
                  Name: {item.details.payeeName} (Private Citizen)
                </p>
                <p className="text-[11px] text-[var(--satark-ink-secondary)]">
                  Bank Provider: ICICI Bank UPI Handler (@okicici)
                </p>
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
                <tr>
                  <td className="py-2 px-3 font-semibold text-[var(--satark-ink-muted)]">
                    pa (Payee VPA)
                  </td>
                  <td className="py-2 px-3">ravi.kumar1992@okicici</td>
                  <td className="py-2 px-3 text-[var(--satark-signal-orange)] font-bold">
                    ravi.kumar1992@okicici
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-[var(--satark-ink-muted)]">
                    pn (Payee Name)
                  </td>
                  <td className="py-2 px-3">Ravi%20Kumar</td>
                  <td className="py-2 px-3 font-bold">Ravi Kumar</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-[var(--satark-ink-muted)]">
                    am (Amount)
                  </td>
                  <td className="py-2 px-3">18500.00</td>
                  <td className="py-2 px-3 font-bold">INR 18,500.00</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-[var(--satark-ink-muted)]">
                    tn (Transaction Note)
                  </td>
                  <td className="py-2 px-3">Verification%20Fee%20ND4892</td>
                  <td className="py-2 px-3">Verification Fee ND4892</td>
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
            Key Financial Contradiction Found:
          </p>
          <p>
            Payment handler routes to a personal Google Pay / ICICI account (
            <strong className="underline">ravi.kumar1992@okicici</strong>). Government agencies and
            cyber police never receive bond deposits on private individual handles.
          </p>
        </div>
      </div>
    </div>
  );
};
