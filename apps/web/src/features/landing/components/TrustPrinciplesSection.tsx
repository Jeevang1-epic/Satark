import React from 'react';
import { ShieldCheck, FileCheck, UserCheck, LockKeyhole, Play } from 'lucide-react';
import { PaperSurface } from '../../../components/ui/PaperSurface';
import { Button } from '../../../components/ui/Button';
import { InkUnderline } from '../../../components/doodles/InkUnderline';

export const TrustPrinciplesSection: React.FC = () => {
  const principles = [
    {
      title: 'Evidence First',
      icon: <FileCheck className="w-6 h-6 text-[var(--satark-trust-blue)]" />,
      description:
        'We never output an assertion without a direct, verifiable link to a timestamp, extracted text line, or decoded payment artifact.',
      guarantee: 'Grounded Source Traceability',
    },
    {
      title: 'Explainable Findings',
      icon: <ShieldCheck className="w-6 h-6 text-[var(--satark-verified-green)]" />,
      description:
        'Instead of opaque "87% fraud risk" numbers, we show the factual gap: "The caller claims to be CBI, but the payment is directed to an ICICI personal account."',
      guarantee: 'Transparent Reasoning',
    },
    {
      title: 'Human in Total Control',
      icon: <UserCheck className="w-6 h-6 text-[var(--satark-caution-amber)]" />,
      description:
        'Satark empowers your decision-making. We never lock your device, take automated banking actions, or make irreversible claims.',
      guarantee: 'Advisory Intelligence',
    },
    {
      title: 'Privacy by Design',
      icon: <LockKeyhole className="w-6 h-6 text-[var(--satark-signal-orange)]" />,
      description:
        'Server logs strictly redact phone numbers, account numbers, names, and raw files. Your case evidence is stored securely and never sold or used for training.',
      guarantee: 'Zero-Telemetry Logging',
    },
  ];

  return (
    <section
      id="trust"
      className="py-20 bg-[var(--satark-canvas-subtle)] border-t border-[var(--satark-border)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--satark-paper-pure)] border border-[var(--satark-border)] text-xs font-mono font-medium text-[var(--satark-verified-green)]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>AI Security, Privacy &amp; Trust Core</span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--satark-ink)]">
            Built on Uncompromising{' '}
            <span className="relative inline-block">
              Trust Principles
              <InkUnderline
                color="var(--satark-verified-green)"
                variant="straight"
                className="absolute -bottom-1 left-0"
              />
            </span>
          </h2>
          <p className="text-base text-[var(--satark-ink-secondary)] leading-relaxed">
            In high-stakes security situations, trust cannot be assumed — it must be mathematically
            and architecturally guaranteed.
          </p>
        </div>

        {/* 4 Trust Principles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {principles.map((principle) => (
            <PaperSurface
              key={principle.title}
              variant="sheet"
              padding="lg"
              className="space-y-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-[var(--satark-paper-muted)]">
                  {principle.icon}
                </div>
                <div>
                  <h3 className="font-editorial text-xl font-bold text-[var(--satark-ink)]">
                    {principle.title}
                  </h3>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--satark-ink-muted)]">
                    {principle.guarantee}
                  </span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
                {principle.description}
              </p>
            </PaperSurface>
          ))}
        </div>

        {/* Final CTA Banner */}
        <div className="mt-16 max-w-4xl mx-auto">
          <PaperSurface
            variant="elevated"
            padding="xl"
            className="border-2 border-[var(--satark-ink)] text-center space-y-6 bg-[var(--satark-paper-pure)]"
          >
            <div className="space-y-2 max-w-2xl mx-auto">
              <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--satark-ink)]">
                Experience the Seeded Evidence OS Demo
              </h3>
              <p className="text-xs sm:text-sm text-[var(--satark-ink-secondary)]">
                Walk through an authentic simulated Digital Arrest case with 4 multimodal artifacts.
                Inspect the cross-modal contradiction engine with zero risk.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button
                to="/demo"
                variant="primary"
                size="lg"
                icon={<Play className="w-4 h-4 fill-current text-[var(--satark-signal-orange)]" />}
                iconPosition="left"
              >
                Launch Seeded Demo Case
              </Button>
              <Button to="/privacy" variant="secondary" size="lg">
                Read Privacy Architecture
              </Button>
            </div>
          </PaperSurface>
        </div>
      </div>
    </section>
  );
};
