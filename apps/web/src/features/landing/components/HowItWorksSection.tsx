import React from 'react';
import { UploadCloud, FileSearch, GitCompare, AlertOctagon, CheckCircle2 } from 'lucide-react';
import { InkUnderline } from '../../../components/doodles/InkUnderline.js';

export const HowItWorksSection: React.FC = () => {
  const steps = [
    {
      number: '01',
      title: 'Collect Evidence',
      icon: <UploadCloud className="w-4 h-4 text-[var(--satark-trust-blue)]" />,
      description:
        'Upload screenshots, call audio, PDF notices, payment QRs, or paste text directly into a private case desk.',
      tag: 'Multi-Modal Ingestion',
    },
    {
      number: '02',
      title: 'Extract Grounded Facts',
      icon: <FileSearch className="w-4 h-4 text-[var(--satark-caution-amber)]" />,
      description:
        'Deterministic QR/UPI decoders and multimodal extraction identify claimed agencies, officers, amounts, and deadlines.',
      tag: 'Entity & Claim Extraction',
    },
    {
      number: '03',
      title: 'Cross-Check Modalities',
      icon: <GitCompare className="w-4 h-4 text-[var(--satark-trust-blue)]" />,
      description:
        'Every assertion is linked back to its source artifact, tracing identity claims across text, voice, PDF, and payment.',
      tag: 'Graph Correlation',
    },
    {
      number: '04',
      title: 'Reveal Contradictions',
      icon: <AlertOctagon className="w-4 h-4 text-[var(--satark-signal-orange)]" />,
      description:
        'Deterministic rules flag critical identity divergence when an official agency claim routes funds to a personal UPI ID.',
      tag: 'Identity Divergence',
    },
    {
      number: '05',
      title: 'Act Safely',
      icon: <CheckCircle2 className="w-4 h-4 text-[var(--satark-verified-green)]" />,
      description:
        'Generate a redacted evidence dossier and follow calm official checklists for 1930 Cyber Crime or DoT Chakshu.',
      tag: 'Protective Safety Actions',
    },
  ];

  return (
    <section
      id="how-it-works"
      className="py-16 sm:py-20 bg-[var(--satark-canvas)] border-b border-[var(--satark-border)]"
    >
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl space-y-3 mb-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--satark-ink-muted)] font-semibold">
            5-Stage Intelligence Chain
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--satark-ink)] leading-[1.15]">
            How Satark Cross-Examines{' '}
            <span className="relative inline-block pb-1">
              Evidence
              <InkUnderline
                color="var(--satark-trust-blue)"
                variant="straight"
                className="absolute bottom-0 left-0 w-full"
              />
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[var(--satark-ink-secondary)] leading-relaxed">
            Every stage is inspectable, source-anchored, and reproducible — no opaque risk scores.
          </p>
        </div>

        {/* Symmetrical Architectural Ledger (Zero Orphan Slots across mobile, tablet, desktop) */}
        <div className="rounded-xl border border-[var(--satark-border)] bg-[var(--satark-paper-pure)] overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:gap-px bg-[var(--satark-border)]">
          {steps.map((step, index) => (
            <div
              key={step.number}
              className={`bg-[var(--satark-paper-pure)] p-5 sm:p-6 flex flex-col justify-between gap-5 hover:bg-[var(--satark-paper-elevated)] transition-colors ${
                index === steps.length - 1 ? 'sm:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[var(--satark-signal-orange-dark)] tabular-nums">
                    {step.number}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)] flex items-center justify-center">
                    {step.icon}
                  </div>
                </div>

                <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)] leading-snug">
                  {step.title}
                </h3>

                <p className="text-xs sm:text-[13px] text-[var(--satark-ink-secondary)] leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--satark-border-subtle)] text-[10px] font-mono uppercase tracking-wider text-[var(--satark-ink-muted)]">
                {step.tag}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
