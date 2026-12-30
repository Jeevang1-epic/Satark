import React from 'react';
import { ShieldCheck, FileCheck, UserCheck, LockKeyhole, Play, UploadCloud } from 'lucide-react';
import { Button } from '../../../components/ui/Button.js';
import { InkUnderline } from '../../../components/doodles/InkUnderline.js';

export const TrustPrinciplesSection: React.FC = () => {
  const principles = [
    {
      title: 'Evidence First',
      icon: <FileCheck className="w-5 h-5 text-[var(--satark-trust-blue)]" />,
      description:
        'Every assertion links directly to a verifiable source anchor — an exact message line, audio excerpt, document seal, or deterministically parsed UPI URI.',
      guarantee: 'Grounded Source Traceability',
    },
    {
      title: 'Explainable Findings',
      icon: <ShieldCheck className="w-5 h-5 text-[var(--satark-verified-green)]" />,
      description:
        'Instead of opaque fraud percentages, Satark shows the exact factual gap: claimed agency versus registered UPI beneficiary name and handle.',
      guarantee: 'Transparent Reasoning',
    },
    {
      title: 'Human in Total Control',
      icon: <UserCheck className="w-5 h-5 text-[var(--satark-caution-amber)]" />,
      description:
        'Satark advises without overreaching. We never lock devices, initiate bank actions, or auto-file legal complaints on your behalf.',
      guarantee: 'Advisory Intelligence',
    },
    {
      title: 'Privacy by Design',
      icon: <LockKeyhole className="w-5 h-5 text-[var(--satark-signal-orange)]" />,
      description:
        'Zero-retention ephemeral analysis processes evidence strictly in memory, while server logs redact phone numbers, UPI IDs, account details, and raw buffers.',
      guarantee: 'Zero-Telemetry Logging',
    },
  ];

  return (
    <section id="trust" className="py-16 sm:py-20 bg-[var(--satark-paper-elevated)]">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--satark-verified-green)] font-semibold">
            AI Security, Privacy &amp; Trust Architecture
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--satark-ink)] leading-[1.15]">
            Built on uncompromising{' '}
            <span className="relative inline-block pb-1">
              trust principles
              <InkUnderline
                color="var(--satark-verified-green)"
                variant="straight"
                className="absolute bottom-0 left-0 w-full"
              />
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[var(--satark-ink-secondary)] leading-relaxed">
            When someone is threatened with arrest or account seizure, trust has to be architectural
            and inspectable — never assumed.
          </p>
        </div>

        {/* 2x2 Architectural Hairline Ledger */}
        <div className="rounded-xl border border-[var(--satark-border)] bg-[var(--satark-border)] grid grid-cols-1 md:grid-cols-2 gap-px overflow-hidden">
          {principles.map((principle) => (
            <div
              key={principle.title}
              className="bg-[var(--satark-paper-pure)] p-6 sm:p-8 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)] flex items-center justify-center shrink-0">
                    {principle.icon}
                  </div>
                  <h3 className="font-editorial text-xl font-bold text-[var(--satark-ink)]">
                    {principle.title}
                  </h3>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--satark-ink-muted)]">
                  {principle.guarantee}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
                {principle.description}
              </p>
            </div>
          ))}
        </div>

        {/* Calm Closing CTA Bar */}
        <div className="rounded-2xl border border-[var(--satark-border-strong)] bg-[var(--satark-canvas)] p-6 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--satark-ink)]">
              Inspect the Evidence Desk yourself
            </h3>
            <p className="text-xs sm:text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
              Walk through the seeded 4-artifact Digital Arrest case or upload suspicious messages,
              screenshots, audio, and payment QRs for zero-retention cross-examination.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              to="/demo"
              variant="primary"
              size="lg"
              icon={<Play className="w-4 h-4 fill-current text-[var(--satark-signal-orange)]" />}
              iconPosition="left"
            >
              Launch Seeded Demo Case
            </Button>
            <Button
              to="/check"
              variant="secondary"
              size="lg"
              icon={<UploadCloud className="w-4 h-4 text-[var(--satark-signal-orange)]" />}
              iconPosition="left"
            >
              New Live Check
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
