import React from 'react';
import { Play, UploadCloud, ArrowDown, Shield, Eye, Lock } from 'lucide-react';
import { Button } from '../../../components/ui/Button.js';
import { InkUnderline } from '../../../components/doodles/InkUnderline.js';
import { FloatingEvidencePaths } from '../../../components/doodles/FloatingEvidencePaths.js';
import { EvidenceMockStack } from './EvidenceMockStack.js';

export const HeroSection: React.FC = () => {
  return (
    <section className="relative overflow-hidden bg-[var(--satark-canvas)] border-b border-[var(--satark-border)]">
      <FloatingEvidencePaths
        tone="paper"
        pathCount={24}
        className="paper-grain-bg pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
      >
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Narrative */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[var(--satark-ink-muted)]">
                <span className="w-2 h-2 rounded-full bg-[var(--satark-verified-green)] shrink-0" />
                <span>Evidence Intelligence OS &bull; Zero-Retention Capable</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl xl:text-[3.65rem] font-bold tracking-[-0.025em] text-[var(--satark-ink)] leading-[1.08]">
                Fraud arrives as a convincing story.{' '}
                <span className="relative inline-block text-[var(--satark-signal-orange)] pb-1">
                  Satark
                  <InkUnderline
                    variant="double"
                    color="var(--satark-signal-orange)"
                    className="absolute bottom-0 left-0 w-full"
                  />
                </span>{' '}
                checks whether the{' '}
                <span className="italic font-semibold text-[var(--satark-ink)]">
                  evidence agrees.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--satark-ink-secondary)] leading-relaxed max-w-xl">
                Scammers coordinate WhatsApp summons, urgent voice notes, fabricated PDF warrants,
                and UPI QR codes to manufacture panic. Satark cross-examines every artifact side by
                side to reveal factual contradictions before money leaves your account.
              </p>

              {/* High-Contrast Primary & Secondary Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  to="/demo"
                  variant="primary"
                  size="lg"
                  icon={
                    <Play className="w-4 h-4 fill-current text-[var(--satark-signal-orange)]" />
                  }
                  iconPosition="left"
                >
                  Run Seeded Demo Case
                </Button>
                <Button
                  to="/check"
                  variant="secondary"
                  size="lg"
                  icon={<UploadCloud className="w-4 h-4 text-[var(--satark-signal-orange)]" />}
                  iconPosition="left"
                >
                  Check Your Evidence
                </Button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[var(--satark-ink-secondary)] hover:text-[var(--satark-ink)] transition-colors"
                >
                  <span>How it works</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Quiet Editorial Guarantees Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-[var(--satark-border)] text-xs text-[var(--satark-ink-secondary)]">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[var(--satark-verified-green)] shrink-0" />
                  <span>Zero raw evidence logged</span>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[var(--satark-trust-blue)] shrink-0" />
                  <span>Source-grounded findings</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[var(--satark-caution-amber)] shrink-0" />
                  <span>Human in complete control</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Evidence Desk */}
            <div className="lg:col-span-6">
              <EvidenceMockStack />
            </div>
          </div>
        </div>
      </FloatingEvidencePaths>
    </section>
  );
};
