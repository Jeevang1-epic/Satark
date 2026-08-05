import React from 'react';
import { UploadCloud, FileSearch, GitCompare, AlertOctagon, CheckCircle2 } from 'lucide-react';
import { PaperSurface } from '../../../components/ui/PaperSurface';
import { InkUnderline } from '../../../components/doodles/InkUnderline';

export const HowItWorksSection: React.FC = () => {
  const steps = [
    {
      number: '01',
      title: 'Collect Evidence',
      icon: <UploadCloud className="w-5 h-5 text-[var(--satark-trust-blue)]" />,
      description:
        'Upload call recordings, SMS/chat screenshots, PDF warrants, or payment QRs into a unified, encrypted local case workspace.',
      tag: 'Multi-Modal Ingestion',
    },
    {
      number: '02',
      title: 'Extract Grounded Facts',
      icon: <FileSearch className="w-5 h-5 text-[var(--satark-caution-amber)]" />,
      description:
        'Deterministic parsers and multimodal AI extract claimed agencies, officer names, bank details, UPI handles, amounts, and deadlines.',
      tag: 'Entity & Claim Extraction',
    },
    {
      number: '03',
      title: 'Cross-Check Across Modalities',
      icon: <GitCompare className="w-5 h-5 text-[var(--satark-trust-blue)]" />,
      description:
        'Satark connects every artifact into an evidence graph, tracing the claimed identity from the voice call to the final payment destination.',
      tag: 'Graph Correlation',
    },
    {
      number: '04',
      title: 'Reveal the Contradictions',
      icon: <AlertOctagon className="w-5 h-5 text-[var(--satark-signal-orange)]" />,
      description:
        'If the caller claims to be the Police or CBI but the UPI QR belongs to an individual savings account, Satark flags the critical mismatch.',
      tag: 'Identity Divergence',
    },
    {
      number: '05',
      title: 'Recommend Safe Next Steps',
      icon: <CheckCircle2 className="w-5 h-5 text-[var(--satark-verified-green)]" />,
      description:
        'Provides calm, verifiable emergency steps: do not pay, verify via official portals, preserve evidence, and report to 1930/Chakshu.',
      tag: 'Protective Safety Actions',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-[var(--satark-canvas)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--satark-paper-muted)] border border-[var(--satark-border)] text-xs font-mono font-medium text-[var(--satark-ink)]">
            <span>5-Stage Intelligence Chain</span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--satark-ink)]">
            How Satark Cross-Examines{' '}
            <span className="relative inline-block">
              Evidence
              <InkUnderline
                color="var(--satark-trust-blue)"
                variant="straight"
                className="absolute -bottom-1 left-0"
              />
            </span>
          </h2>
          <p className="text-base text-[var(--satark-ink-secondary)] leading-relaxed">
            Every step is explainable, source-grounded, and traceable to the exact timestamp or
            document section.
          </p>
        </div>

        {/* 5-Step Pipeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {steps.map((step) => (
            <PaperSurface
              key={step.number}
              variant="sheet"
              padding="md"
              className="flex flex-col justify-between hover:border-[var(--satark-border-strong)] transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[var(--satark-ink-muted)]">
                    {step.number}
                  </span>
                  <div className="p-2 rounded-lg bg-[var(--satark-paper-muted)]">{step.icon}</div>
                </div>

                <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)] leading-snug">
                  {step.title}
                </h3>

                <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--satark-border-subtle)] text-[10px] font-mono uppercase tracking-wider text-[var(--satark-ink-muted)]">
                {step.tag}
              </div>
            </PaperSurface>
          ))}
        </div>
      </div>
    </section>
  );
};
