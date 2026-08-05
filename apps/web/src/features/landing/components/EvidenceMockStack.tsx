import React from 'react';
import { MessageSquare, FileText, Mic, QrCode, AlertTriangle } from 'lucide-react';
import { PaperSurface } from '../../../components/ui/PaperSurface';
import { Badge } from '../../../components/ui/Badge';
import { DoodleArrow } from '../../../components/doodles/DoodleArrow';

export const EvidenceMockStack: React.FC = () => {
  return (
    <div className="relative w-full max-w-lg mx-auto lg:max-w-none">
      {/* Background paper glow */}
      <div className="absolute -inset-2 bg-gradient-to-tr from-[var(--satark-canvas-subtle)] to-[var(--satark-paper-muted)] rounded-2xl -rotate-1 opacity-70" />

      <PaperSurface
        variant="elevated"
        padding="lg"
        className="relative z-10 border border-[var(--satark-border)] shadow-xl overflow-hidden"
      >
        {/* Dossier Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--satark-border)]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--satark-signal-orange)] animate-pulse" />
            <span className="font-mono text-xs uppercase tracking-wider font-semibold text-[var(--satark-ink)]">
              Multi-Source Evidence Dossier #048
            </span>
          </div>
          <Badge variant="demo" size="sm">
            Simulation
          </Badge>
        </div>

        {/* Evidence Items Grid / Stack */}
        <div className="space-y-3">
          {/* Item 1: WhatsApp Message */}
          <div className="p-3.5 rounded-lg bg-[var(--satark-paper-pure)] border border-[var(--satark-border-subtle)] shadow-xs transition-transform hover:-translate-y-0.5">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--satark-ink)]">
                <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />
                <span>WhatsApp Message</span>
              </div>
              <span className="font-mono text-[10px] text-[var(--satark-ink-muted)]">10:42 AM</span>
            </div>
            <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed">
              "This is{' '}
              <span className="font-semibold bg-[#fee79a]/60 px-1 rounded">
                National Security Services
              </span>
              . A warrant of arrest has been issued. Settle fee immediately to avoid custody."
            </p>
          </div>

          {/* Item 2: Voice Note */}
          <div className="p-3.5 rounded-lg bg-[var(--satark-paper-pure)] border border-[var(--satark-border-subtle)] shadow-xs transition-transform hover:-translate-y-0.5">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--satark-ink)]">
                <Mic className="w-3.5 h-3.5 text-[var(--satark-signal-orange)]" />
                <span>Voice Note (DSP Sharma)</span>
              </div>
              <span className="font-mono text-[10px] text-[var(--satark-ink-muted)]">0:42 sec</span>
            </div>
            <div className="flex items-center gap-2 bg-[var(--satark-paper-muted)]/60 p-1.5 rounded text-[11px] font-mono text-[var(--satark-ink-secondary)]">
              <span className="text-[var(--satark-signal-orange)]">▶ |||||▌||||▌|||</span>
              <span className="text-[10px] text-[var(--satark-ink-muted)]">
                "Do not disconnect this call..."
              </span>
            </div>
          </div>

          {/* Item 3: Fake Notice */}
          <div className="p-3.5 rounded-lg bg-[var(--satark-paper-pure)] border border-[var(--satark-border-subtle)] shadow-xs transition-transform hover:-translate-y-0.5">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--satark-ink)]">
                <FileText className="w-3.5 h-3.5 text-[var(--satark-trust-blue)]" />
                <span>Notice of Attachment.pdf</span>
              </div>
              <span className="font-mono text-[10px] text-[var(--satark-ink-muted)]">
                Official Seal
              </span>
            </div>
            <p className="text-xs text-[var(--satark-ink-muted)] italic">
              "Immediate verification penalty of ₹18,500 required under Section 41A."
            </p>
          </div>

          {/* Item 4: Payment QR / UPI Destination */}
          <div className="p-3.5 rounded-lg bg-[var(--satark-paper-pure)] border-2 border-[var(--satark-signal-orange)]/60 bg-[var(--satark-signal-orange-light)]/20 shadow-xs">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--satark-signal-orange)]">
                <QrCode className="w-4 h-4 text-[var(--satark-signal-orange)]" />
                <span>Decoded UPI Payment Target</span>
              </div>
              <Badge variant="signal" size="sm">
                Target
              </Badge>
            </div>
            <div className="font-mono text-xs text-[var(--satark-ink)] flex items-center justify-between bg-white p-2 rounded border border-[var(--satark-signal-orange-border)]">
              <div>
                <p className="font-bold text-[var(--satark-signal-orange)]">
                  ravi.kumar1992@okicici
                </p>
                <p className="text-[11px] text-[var(--satark-ink-secondary)]">
                  Name: Ravi Kumar (Individual)
                </p>
              </div>
              <span className="font-bold text-sm text-[var(--satark-ink)]">₹18,500</span>
            </div>
          </div>
        </div>

        {/* Grounded Contradiction Callout */}
        <div className="mt-4 pt-3 border-t border-[var(--satark-border)] bg-[var(--satark-signal-orange-light)]/70 -mx-7 -mb-7 p-4 px-6 border-t-2 border-[var(--satark-signal-orange)]">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[var(--satark-signal-orange)] shrink-0 mt-0.5" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs uppercase tracking-wider text-[var(--satark-signal-orange)]">
                  Cross-Modal Contradiction Detected
                </span>
              </div>
              <p className="text-xs text-[var(--satark-ink)] mt-1 leading-snug">
                Claimed authority is{' '}
                <strong className="underline">National Security Services</strong>, but payment route
                leads to private individual <strong className="underline">Ravi Kumar</strong>.
              </p>
            </div>
          </div>
        </div>
      </PaperSurface>

      {/* Floating Annotation */}
      <div className="hidden sm:flex absolute -bottom-6 -right-6 items-center gap-1.5 bg-[var(--satark-paper-pure)] px-3 py-1.5 rounded-full border border-[var(--satark-border)] shadow-md z-20">
        <span className="font-annotation text-sm text-[var(--satark-signal-orange)] font-bold">
          Discovered in seconds
        </span>
        <DoodleArrow
          direction="curved-up"
          color="var(--satark-signal-orange)"
          className="w-6 h-4"
        />
      </div>
    </div>
  );
};
