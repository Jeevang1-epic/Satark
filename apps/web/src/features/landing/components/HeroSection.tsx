import React from 'react';
import { Play, ArrowDown, Shield, Eye, Lock } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { InkUnderline } from '../../../components/doodles/InkUnderline';
import { DoodleSparkle } from '../../../components/doodles/DoodleSparkle';
import { FloatingEvidencePaths } from '../../../components/doodles/FloatingEvidencePaths';
import { EvidenceMockStack } from './EvidenceMockStack';

export const HeroSection: React.FC = () => {
  return (
    <section className="relative overflow-hidden bg-[#171714]">
      <FloatingEvidencePaths tone="ink" pathCount={24} className="pt-12 pb-20 md:pt-16 md:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Hero Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#242320] border border-[#38352e] text-xs font-mono font-medium text-[#e8e4dc]">
                <span className="w-2 h-2 rounded-full bg-[var(--satark-verified-green)]" />
                Theme #12 &bull; AI Security, Privacy &amp; Trust
              </div>

              <div className="space-y-2">
                <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#FAF8F5] leading-[1.1]">
                  Fraud arrives as a <br className="hidden sm:inline" />
                  <span className="relative inline-block text-[#FAF8F5]">
                    convincing story.
                    <InkUnderline
                      variant="double"
                      color="var(--satark-signal-orange)"
                      className="absolute -bottom-2 left-0 w-full"
                    />
                  </span>
                  <br />
                  Satark checks whether the <br className="hidden sm:inline" />
                  <span className="text-[#6897df]">evidence agrees.</span>
                </h1>
              </div>

              <p className="text-base sm:text-lg text-[#b8b3a7] leading-relaxed max-w-2xl">
                When panic strikes, fraudsters weave believable stories across WhatsApp messages,
                fake arrest warrants, urgent voice notes, and payment QR codes. Satark is an
                evidence intelligence OS that cross-checks facts across every artifact to reveal
                hidden contradictions before you pay.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button
                  to="/demo"
                  variant="primary"
                  size="lg"
                  icon={
                    <Play className="w-4 h-4 fill-current text-[var(--satark-signal-orange)]" />
                  }
                  iconPosition="left"
                  className="shadow-lg hover:shadow-xl"
                >
                  Run Seeded Demo Case
                </Button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-medium text-[#FAF8F5] hover:bg-[#252420] border border-[#38352e] transition-colors"
                >
                  <span>See how it works</span>
                  <ArrowDown className="w-4 h-4 text-[#8a857a]" />
                </a>
              </div>

              {/* Micro Trust Principles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-[#2a2822] text-xs text-[#a09c91]">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[var(--satark-verified-green)] shrink-0" />
                  <span>Zero raw evidence logged</span>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[#6897df] shrink-0" />
                  <span>Source-grounded findings</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[var(--satark-caution-amber)] shrink-0" />
                  <span>Human in total control</span>
                </div>
              </div>
            </div>

            {/* Right Hero Composition */}
            <div className="lg:col-span-5 relative">
              <div className="absolute -top-6 -right-6 text-[var(--satark-signal-orange)] hidden sm:block">
                <DoodleSparkle size={32} />
              </div>
              <EvidenceMockStack />
            </div>
          </div>
        </div>
      </FloatingEvidencePaths>

      {/* Subtle dotted transition border into warm paper content */}
      <div
        className="w-full h-1.5 bg-repeat-x border-b border-[#2a2822]"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(217, 209, 195, 0.25) 1px, transparent 1px)',
          backgroundSize: '12px 100%',
        }}
        aria-hidden="true"
      />
    </section>
  );
};
