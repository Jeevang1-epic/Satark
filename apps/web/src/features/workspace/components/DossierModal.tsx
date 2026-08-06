import React from 'react';
import { X, ShieldCheck, Printer, Lock, FileText, CheckCircle2 } from 'lucide-react';
import { DemoFixtureData } from '../../demo/fixtures/digitalArrestCase';
import { PaperSurface } from '../../../components/ui/PaperSurface';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';

interface DossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  fixture: DemoFixtureData;
}

export const DossierModal: React.FC<DossierModalProps> = ({ isOpen, onClose, fixture }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-modal-title"
    >
      <PaperSurface
        variant="sheet"
        padding="xl"
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[var(--satark-paper-pure)] border-2 border-[var(--satark-ink)] shadow-[6px_6px_0px_rgba(23,23,20,0.9)] space-y-6 relative"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b-2 border-[var(--satark-border)]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[var(--satark-paper-muted)] text-[var(--satark-ink)]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="dossier-modal-title"
                className="font-editorial text-xl font-bold text-[var(--satark-ink)]"
              >
                Redacted Fraud Evidence Dossier
              </h2>
              <span className="font-mono text-[11px] text-[var(--satark-ink-muted)]">
                Dossier Version {fixture.report.version}.0 &bull; ID: {fixture.report.id}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Dossier Modal"
            className="p-1.5 rounded-lg text-[var(--satark-ink-muted)] hover:text-[var(--satark-ink)] hover:bg-[var(--satark-paper-muted)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Privacy & Redaction Settings Banner */}
        <div className="p-4 rounded-xl bg-[var(--satark-trust-blue-light)] border border-[var(--satark-trust-blue-border)] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[var(--satark-trust-blue)] font-medium">
            <Lock className="w-4 h-4" />
            <span>
              Demonstration Redaction Mask: Phone [MASKED] &bull; Bank Acc [MASKED] &bull; UPI
              [VISIBLE]
            </span>
          </div>
          <Badge variant="trust" size="sm">
            Privacy Principles Applied
          </Badge>
        </div>

        {/* Report Sections */}
        <div className="space-y-4">
          {fixture.report.sections.map((section, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-white border border-[var(--satark-border-subtle)] space-y-2"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-[var(--satark-ink)]">{section.title}</h3>
                <span className="text-[11px] font-mono text-[var(--satark-ink-muted)]">
                  {section.summary}
                </span>
              </div>
              <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed whitespace-pre-line font-mono">
                {section.body}
              </p>
            </div>
          ))}
        </div>

        {/* Evidence Hash Integrity Table */}
        <div className="space-y-2">
          <span className="font-mono text-xs font-bold text-[var(--satark-ink)]">
            Demonstration Artifact Integrity Checksums
          </span>
          <div className="overflow-x-auto rounded-lg border border-[var(--satark-border-subtle)] bg-white text-xs font-mono">
            <table className="w-full text-left">
              <thead className="bg-[var(--satark-paper-muted)] text-[var(--satark-ink-secondary)] border-b border-[var(--satark-border-subtle)]">
                <tr>
                  <th className="py-2 px-3">Artifact</th>
                  <th className="py-2 px-3">Modality</th>
                  <th className="py-2 px-3">Demo SHA-256</th>
                  <th className="py-2 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--satark-border-subtle)] text-[var(--satark-ink)]">
                {fixture.evidenceItems.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2 px-3 font-semibold">{ev.originalName}</td>
                    <td className="py-2 px-3 uppercase text-[10px] text-[var(--satark-ink-muted)]">
                      {ev.kind}
                    </td>
                    <td className="py-2 px-3 text-[10px] text-[var(--satark-ink-muted)]">
                      {ev.sha256.slice(0, 24)}...
                    </td>
                    <td className="py-2 px-3 text-[var(--satark-verified-green)] font-bold text-[10px]">
                      SEEDED MATCH
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-[var(--satark-border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--satark-ink-muted)]">
            <ShieldCheck className="w-4 h-4 text-[var(--satark-verified-green)]" />
            <span>Report preview — Export template for manual submission</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              icon={<Printer className="w-4 h-4" />}
            >
              Report Preview (Print)
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={onClose}
              icon={<CheckCircle2 className="w-4 h-4" />}
            >
              Close Dossier
            </Button>
          </div>
        </div>
      </PaperSurface>
    </div>
  );
};
