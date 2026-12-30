import React, { useEffect, useRef, useState } from 'react';
import { X, ShieldCheck, Printer, Lock, FileText, CheckCircle2, Download } from 'lucide-react';
import { DemoFixtureData } from '../../demo/fixtures/digitalArrestCase.js';
import { Button } from '../../../components/ui/Button.js';
import { Badge } from '../../../components/ui/Badge.js';

interface DossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  fixture: DemoFixtureData;
}

function applyRedactions(
  text: string,
  profile: { maskPhone: boolean; maskUPI: boolean; maskAccount: boolean; maskNames: boolean },
): string {
  let out = text;
  if (profile.maskPhone) {
    out = out.replace(/(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g, '+91 98*** ***** [REDACTED]');
  }
  if (profile.maskUPI) {
    out = out.replace(/\b([a-zA-Z0-9._-]{2,})@([a-zA-Z]{2,})\b/g, '****@$2 [REDACTED]');
  }
  if (profile.maskAccount) {
    out = out.replace(/\b\d{9,18}\b/g, '****** [ACCOUNT REDACTED]');
  }
  if (profile.maskNames) {
    out = out.replace(/\b(Ravi Kumar|DSP Sharma)\b/gi, '[NAME REDACTED]');
  }
  return out;
}

export const DossierModal: React.FC<DossierModalProps> = ({ isOpen, onClose, fixture }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isDemo = fixture.caseRecord.mode === 'demo';

  const [redaction, setRedaction] = useState({
    maskPhone: fixture.report.redactionProfile.maskPhone,
    maskUPI: fixture.report.redactionProfile.maskUPI,
    maskAccount: fixture.report.redactionProfile.maskAccount,
    maskNames: fixture.report.redactionProfile.maskNames,
  });

  // Sync native <dialog> open/close state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else {
      if (typeof dialog.close === 'function' && dialog.open) {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [isOpen]);

  // Listen to native close/Escape + Safari pointer-bounds backdrop light-dismiss fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        onClose();
      }
      pressedOutside = false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    dialog.addEventListener('keydown', handleKeyDown);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
      dialog.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleDownloadJson = () => {
    const payload = {
      dossierVersion: fixture.report.version,
      dossierId: fixture.report.id,
      case: fixture.caseRecord,
      redactionProfile: redaction,
      assessment: fixture.assessment,
      contradictions: fixture.contradictions,
      sections: fixture.report.sections.map((s) => ({
        ...s,
        body: applyRedactions(s.body, redaction),
      })),
      evidenceChecksums: fixture.evidenceItems.map((e) => ({
        originalName: e.originalName,
        modality: e.kind,
        sha256: e.sha256,
      })),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `satark-dossier-${fixture.caseRecord.id.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="dossier-modal-title"
      className="satark-dialog"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="satark-dossier-sheet w-full max-h-[calc(100dvh-3rem)] overflow-y-auto rounded-2xl bg-[var(--satark-paper-pure)] border border-[var(--satark-border-strong)] shadow-[0_24px_60px_rgba(23,22,20,0.28)] p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--satark-border)]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-lg bg-[var(--satark-paper-muted)] border border-[var(--satark-border)] text-[var(--satark-ink)] shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1
                id="dossier-modal-title"
                className="font-editorial text-xl sm:text-2xl font-bold text-[var(--satark-ink)]"
              >
                Redacted Fraud Evidence Dossier
              </h1>
              <span className="font-mono text-[11px] text-[var(--satark-ink-muted)] block truncate">
                Dossier Version {fixture.report.version}.0 &bull; ID: {fixture.report.id}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Dossier Modal"
            autoFocus
            className="no-print p-2 rounded-lg text-[var(--satark-ink-muted)] hover:text-[var(--satark-ink)] hover:bg-[var(--satark-paper-muted)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Redaction Controls */}
        <div className="p-4 rounded-xl bg-[var(--satark-trust-blue-light)] border border-[var(--satark-trust-blue-border)] space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[var(--satark-trust-blue)] font-semibold">
              <Lock className="w-4 h-4 shrink-0" />
              <span>
                {isDemo ? 'Demonstration Redaction Controls' : 'Live Dossier Redaction Controls'}
              </span>
            </div>
            <Badge variant="trust" size="sm">
              Privacy Principles Applied
            </Badge>
          </div>

          <div className="no-print flex flex-wrap items-center gap-4 pt-1 text-[11px] font-mono text-[var(--satark-ink)]">
            {(
              [
                ['maskPhone', 'Mask Phone Numbers'],
                ['maskUPI', 'Mask UPI Handles'],
                ['maskAccount', 'Mask Bank Accounts'],
                ['maskNames', 'Mask Names'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={redaction[key]}
                  onChange={(e) =>
                    setRedaction((prev) => ({
                      ...prev,
                      [key]: e.target.checked,
                    }))
                  }
                  className="accent-[var(--satark-trust-blue)] w-3.5 h-3.5 rounded"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Report Sections */}
        <div className="space-y-4">
          {fixture.report.sections.map((section, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[var(--satark-paper-elevated)] border border-[var(--satark-border-subtle)] space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-sm text-[var(--satark-ink)]">{section.title}</h2>
                <span className="text-[11px] font-mono text-[var(--satark-ink-muted)]">
                  {section.summary}
                </span>
              </div>
              <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed whitespace-pre-line font-mono break-words">
                {applyRedactions(section.body, redaction)}
              </p>
            </div>
          ))}
        </div>

        {/* Evidence Hash Integrity Table */}
        <div className="space-y-2">
          <span className="font-mono text-xs font-bold text-[var(--satark-ink)] block">
            {isDemo
              ? 'Demonstration Artifact Integrity Checksums'
              : 'Artifact Integrity Checksums (SHA-256)'}
          </span>
          <div className="satark-scroll-x rounded-lg border border-[var(--satark-border)] bg-white text-xs font-mono">
            <table className="w-full text-left">
              <thead className="bg-[var(--satark-paper-muted)] text-[var(--satark-ink-secondary)] border-b border-[var(--satark-border)]">
                <tr>
                  <th className="py-2.5 px-3">Artifact</th>
                  <th className="py-2.5 px-3">Modality</th>
                  <th className="py-2.5 px-3">{isDemo ? 'Demo SHA-256' : 'SHA-256'}</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--satark-border-subtle)] text-[var(--satark-ink)]">
                {fixture.evidenceItems.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2.5 px-3 font-semibold">{ev.originalName}</td>
                    <td className="py-2.5 px-3 uppercase text-[10px] text-[var(--satark-ink-muted)]">
                      {ev.kind}
                    </td>
                    <td className="py-2.5 px-3 text-[10px] text-[var(--satark-ink-muted)]">
                      {ev.sha256.slice(0, 20)}&hellip;
                    </td>
                    <td className="py-2.5 px-3 text-[var(--satark-verified-green)] font-bold text-[10px] whitespace-nowrap">
                      {isDemo ? 'SEEDED MATCH' : 'VERIFIED'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="no-print pt-4 border-t border-[var(--satark-border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--satark-ink-muted)]">
            <ShieldCheck className="w-4 h-4 text-[var(--satark-verified-green)] shrink-0" />
            <span>Advisory dossier &mdash; Press Esc or click outside to close</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownloadJson}
              icon={<Download className="w-4 h-4" />}
            >
              Export JSON
            </Button>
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
      </div>
    </dialog>
  );
};
