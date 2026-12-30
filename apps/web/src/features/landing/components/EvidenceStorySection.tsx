import React from 'react';
import { PhoneCall, FileWarning, Mic, QrCode, Split } from 'lucide-react';
import { InkUnderline } from '../../../components/doodles/InkUnderline.js';

export const EvidenceStorySection: React.FC = () => {
  const attackStages = [
    {
      step: '01',
      title: 'The Urgent Contact',
      modality: 'WhatsApp / SMS / IVR',
      icon: <PhoneCall className="w-4 h-4 text-[#25D366]" />,
      detail:
        'An incoming message claims an immediate legal emergency, courier seizure, or non-bailable warrant tied to your identity.',
    },
    {
      step: '02',
      title: 'Fabricated Authority',
      modality: 'PDF Summons / Image Seal',
      icon: <FileWarning className="w-4 h-4 text-[var(--satark-trust-blue)]" />,
      detail:
        'Official-looking letterheads, copied government emblems, and misused CrPC citations arrive as supposed proof of jurisdiction.',
    },
    {
      step: '03',
      title: 'The Secrecy Mandate',
      modality: 'Voice Note / Live Call',
      icon: <Mic className="w-4 h-4 text-[var(--satark-caution-amber)]" />,
      detail:
        'Fake "Digital Arrest" scripts prohibit hanging up or speaking to family, isolating the victim from outside verification.',
    },
    {
      step: '04',
      title: 'The Divergent Money Route',
      modality: 'UPI QR / Bank Handle',
      icon: <QrCode className="w-4 h-4 text-[var(--satark-signal-orange)]" />,
      detail:
        'When the "refundable security bond" is demanded, the QR payload routes directly to a private mule UPI account.',
      critical: true,
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-[var(--satark-paper-elevated)] border-b border-[var(--satark-border)]">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Editorial Problem Statement + Synthesis Callout */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--satark-signal-orange-dark)] font-semibold">
                The Multi-Channel Blindspot
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--satark-ink)] leading-[1.15]">
                Why single-channel scam checkers{' '}
                <span className="relative inline-block pb-1">
                  fail
                  <InkUnderline
                    color="var(--satark-signal-orange)"
                    variant="wavy"
                    className="absolute bottom-0 left-0 w-full"
                  />
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[var(--satark-ink-secondary)] leading-relaxed">
                Modern social engineering rarely breaks down inside a single screenshot. Each file
                is crafted to look plausible in isolation — the lie only surfaces when you link the
                claimed identity to the payment destination.
              </p>
            </div>

            <div className="p-5 sm:p-6 rounded-xl bg-[var(--satark-canvas)] border border-[var(--satark-border-strong)] space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-lg bg-[var(--satark-signal-orange)] text-white flex items-center justify-center shrink-0">
                  <Split className="w-4 h-4" />
                </span>
                <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)]">
                  Satark links the whole story to the money
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
                Instead of guessing a black-box risk percentage, Satark extracts deterministic UPI
                payees and cross-checks them against claimed organizations:{' '}
                <strong className="text-[var(--satark-ink)]">
                  government agencies never collect bail, fines, or clearances via private
                  individual UPI handles.
                </strong>
              </p>
            </div>
          </div>

          {/* Right Column: Investigative Vertical Timeline Ledger */}
          <div className="lg:col-span-7 divide-y divide-[var(--satark-border)] border-y border-[var(--satark-border)] bg-[var(--satark-paper-pure)] rounded-xl border">
            {attackStages.map((stage) => (
              <div
                key={stage.step}
                className={`p-5 sm:p-6 flex items-start gap-4 transition-colors ${
                  stage.critical ? 'bg-[var(--satark-signal-orange-light)]/45' : ''
                }`}
              >
                <div className="flex flex-col items-center gap-2 shrink-0 pt-0.5">
                  <span
                    className={`font-mono text-xs font-bold tabular-nums ${
                      stage.critical
                        ? 'text-[var(--satark-signal-orange-dark)]'
                        : 'text-[var(--satark-ink-muted)]'
                    }`}
                  >
                    {stage.step}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)] flex items-center justify-center">
                    {stage.icon}
                  </div>
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-editorial text-lg sm:text-xl font-bold text-[var(--satark-ink)]">
                      {stage.title}
                    </h3>
                    <span
                      className={`font-mono text-[11px] px-2.5 py-0.5 rounded-full border ${
                        stage.critical
                          ? 'bg-[var(--satark-signal-orange-light)] text-[var(--satark-signal-orange-dark)] border-[var(--satark-signal-orange-border)] font-semibold'
                          : 'bg-[var(--satark-paper-muted)] text-[var(--satark-ink-muted)] border-[var(--satark-border-subtle)]'
                      }`}
                    >
                      {stage.modality}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
                    {stage.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
