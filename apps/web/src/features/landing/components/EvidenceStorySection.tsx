import React from 'react';
import { ShieldAlert, Split, PhoneCall, QrCode, FileWarning, SearchX } from 'lucide-react';
import { PaperSurface } from '../../../components/ui/PaperSurface';
import { InkUnderline } from '../../../components/doodles/InkUnderline';

export const EvidenceStorySection: React.FC = () => {
  return (
    <section className="py-20 bg-[var(--satark-canvas-subtle)] border-y border-[var(--satark-border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--satark-paper-pure)] border border-[var(--satark-border)] text-xs font-mono font-medium text-[var(--satark-signal-orange)]">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>The Multi-Channel Threat Vector</span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--satark-ink)]">
            Why Single-Channel Scam Checkers{' '}
            <span className="relative inline-block">
              Fail
              <InkUnderline
                color="var(--satark-signal-orange)"
                variant="wavy"
                className="absolute -bottom-1 left-0"
              />
            </span>
          </h2>
          <p className="text-base text-[var(--satark-ink-secondary)] leading-relaxed">
            Modern social engineering never relies on just a text message. Fraudsters orchestrate an
            escalating multi-sensory environment designed to overwhelm rational skepticism.
          </p>
        </div>

        {/* 4 Multi-Channel Attack Vectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Vector 1: Emotional Text Urgency */}
          <PaperSurface variant="sheet" padding="lg" className="flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#25D366]/15 flex items-center justify-center text-[#25D366]">
                <PhoneCall className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)]">
                1. The Urgent Contact
              </h3>
              <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed">
                The victim receives a WhatsApp message or IVR call claiming an immediate legal
                emergency or customs seizure in their name.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--satark-border-subtle)] text-[11px] font-mono text-[var(--satark-ink-muted)]">
              Modality: Text / Audio
            </div>
          </PaperSurface>

          {/* Vector 2: Imposter Authority */}
          <PaperSurface variant="sheet" padding="lg" className="flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--satark-trust-blue-light)] flex items-center justify-center text-[var(--satark-trust-blue)]">
                <FileWarning className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)]">
                2. Fabricated Authority
              </h3>
              <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed">
                An official-looking document with fake government emblems, police seals, and legal
                terminology is sent as "proof of warrant."
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--satark-border-subtle)] text-[11px] font-mono text-[var(--satark-ink-muted)]">
              Modality: PDF Document
            </div>
          </PaperSurface>

          {/* Vector 3: Psychological Pressure */}
          <PaperSurface variant="sheet" padding="lg" className="flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--satark-caution-amber-light)] flex items-center justify-center text-[var(--satark-caution-amber)]">
                <SearchX className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)]">
                3. The Secrecy Mandate
              </h3>
              <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed">
                "Digital Arrest" mandates demand absolute secrecy. The caller orders the victim to
                stay on the line and tell no family or bankers.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--satark-border-subtle)] text-[11px] font-mono text-[var(--satark-ink-muted)]">
              Modality: Recorded Audio Note
            </div>
          </PaperSurface>

          {/* Vector 4: Mule Account Target */}
          <PaperSurface
            variant="sheet"
            padding="lg"
            className="flex flex-col justify-between border-2 border-[var(--satark-signal-orange)]/40 bg-[var(--satark-signal-orange-light)]/20"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--satark-signal-orange-light)] flex items-center justify-center text-[var(--satark-signal-orange)]">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)]">
                4. The Divergent Route
              </h3>
              <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed">
                When it comes time to pay the "refundable security deposit," the money is directed
                to a personal mule UPI account or personal QR.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--satark-border-subtle)] text-[11px] font-mono font-bold text-[var(--satark-signal-orange)]">
              The Critical Contradiction
            </div>
          </PaperSurface>
        </div>

        {/* Synthesis Callout Banner */}
        <div className="mt-12 max-w-4xl mx-auto">
          <PaperSurface variant="dossier" padding="lg" className="bg-[var(--satark-paper-pure)]">
            <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
              <div className="w-14 h-14 rounded-full bg-[var(--satark-signal-orange)] text-white flex items-center justify-center shrink-0">
                <Split className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h4 className="font-editorial text-xl font-bold text-[var(--satark-ink)]">
                  Satark links the whole story to the money
                </h4>
                <p className="text-xs sm:text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
                  Individual files look convincing alone. But when cross-referenced together, the
                  story breaks down:{' '}
                  <strong className="text-[var(--satark-ink)]">
                    Government agencies never collect bail, fines, or clearances via private
                    individual UPI handles.
                  </strong>
                </p>
              </div>
            </div>
          </PaperSurface>
        </div>
      </div>
    </section>
  );
};
