import React from 'react';
import {
  ShieldCheck,
  Lock,
  Eye,
  CheckCircle2,
  ArrowLeft,
  Play,
  Database,
  FileText,
  ExternalLink,
  UploadCloud,
} from 'lucide-react';
import { PaperSurface } from '../components/ui/PaperSurface.js';
import { Button } from '../components/ui/Button.js';
import { InkUnderline } from '../components/doodles/InkUnderline.js';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="py-10 sm:py-14 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      {/* Back button */}
      <div className="mb-6">
        <Button to="/" variant="ghost" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
          Back to Overview
        </Button>
      </div>

      {/* Header */}
      <div className="space-y-4 mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--satark-trust-blue-light)] border border-[var(--satark-trust-blue-border)] text-xs font-mono font-medium text-[var(--satark-trust-blue)]">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Privacy &amp; Security Architecture</span>
        </div>
        <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[var(--satark-ink)] leading-[1.12]">
          Privacy, Security &amp;{' '}
          <span className="relative inline-block pb-1.5">
            Evidence Trust
            <InkUnderline
              color="var(--satark-trust-blue)"
              variant="straight"
              className="absolute bottom-0 left-0 w-full"
            />
          </span>
        </h1>
        <p className="text-base sm:text-lg text-[var(--satark-ink-secondary)] leading-relaxed">
          Satark is built on the principle that helping people survive fraud should never require
          sacrificing their privacy or digital autonomy.
        </p>
      </div>

      {/* Privacy Guarantees */}
      <div className="space-y-6">
        {/* Section 1: Zero Raw Evidence Logging */}
        <PaperSurface variant="sheet" padding="lg" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[var(--satark-paper-muted)] text-[var(--satark-trust-blue)] shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="font-editorial text-2xl font-bold text-[var(--satark-ink)]">
              1. Zero Raw Evidence Logging
            </h2>
          </div>
          <p className="text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
            Satark supports <strong>Zero-Retention Ephemeral Analysis</strong> (files are processed
            strictly in request memory and never stored in any cloud database or bucket) as well as
            isolated private vault sessions when configured. Server logs strictly redact:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono text-[var(--satark-ink)] bg-[var(--satark-paper-muted)]/70 p-4 rounded-lg border border-[var(--satark-border-subtle)]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--satark-verified-green)] shrink-0" />
              <span>Full Phone Numbers (e.g. +91 98***)</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--satark-verified-green)] shrink-0" />
              <span>Account &amp; Card Numbers (Redacted)</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--satark-verified-green)] shrink-0" />
              <span>Personal Victim Identifiers</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--satark-verified-green)] shrink-0" />
              <span>Raw Image / Audio Buffers</span>
            </li>
          </ul>
        </PaperSurface>

        {/* Section 2: Transparent & Traceable Reasoning */}
        <PaperSurface variant="sheet" padding="lg" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[var(--satark-paper-muted)] text-[var(--satark-verified-green)] shrink-0">
              <Eye className="w-5 h-5" />
            </div>
            <h2 className="font-editorial text-2xl font-bold text-[var(--satark-ink)]">
              2. Source-Grounded Reasoning
            </h2>
          </div>
          <p className="text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
            Satark does not output ungrounded risk percentages or arbitrary scores. Every detected
            contradiction links back directly to the source artifact:
          </p>
          <div className="space-y-2 text-xs sm:text-sm text-[var(--satark-ink-secondary)]">
            <p>
              &bull; <strong className="text-[var(--satark-ink)]">Deterministic Proofs:</strong> QR
              code decoding and UPI URI parsing run deterministically on-device with zero LLM
              hallucination.
            </p>
            <p>
              &bull; <strong className="text-[var(--satark-ink)]">Claim Verification:</strong>{' '}
              Extracted organizational claims are shown side-by-side against the beneficiary name
              and VPA registered on the payment rail.
            </p>
          </div>
        </PaperSurface>

        {/* Section 3: Human Autonomy Guardrail */}
        <PaperSurface variant="sheet" padding="lg" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[var(--satark-paper-muted)] text-[var(--satark-caution-amber)] shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <h2 className="font-editorial text-2xl font-bold text-[var(--satark-ink)]">
              3. Human in Complete Control
            </h2>
          </div>
          <p className="text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
            Satark is an evidence intelligence advisor, not an automated financial gatekeeper:
          </p>
          <ul className="space-y-2 text-xs sm:text-sm text-[var(--satark-ink-secondary)] list-disc pl-5">
            <li>
              We do not freeze bank accounts, execute transactions, or contact law enforcement
              automatically.
            </li>
            <li>
              We provide clear, actionable emergency checklists and printable redacted dossiers so
              you or your family can verify claims independently before acting.
            </li>
          </ul>
        </PaperSurface>

        {/* Section 4: Official Reporting Authorities */}
        <PaperSurface variant="dossier" padding="lg" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[var(--satark-signal-orange-light)] text-[var(--satark-signal-orange)] shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <h2 className="font-editorial text-xl font-bold text-[var(--satark-ink)]">
              Official Fraud Reporting Authorities
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
            Satark prepares structured advisory evidence dossiers and does not submit complaints
            automatically. If you encounter scam communications or financial loss, report directly
            through official government portals:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-[var(--satark-paper-muted)] rounded-lg border border-[var(--satark-border)] space-y-1.5">
              <p className="text-[11px] font-mono uppercase font-bold text-[var(--satark-signal-orange-dark)]">
                Money Transferred / Incident Occurred
              </p>
              <p className="font-bold text-sm text-[var(--satark-ink)]">
                National Cyber Crime Helpline (1930)
              </p>
              <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed">
                Dial <strong>1930</strong> immediately or file an official complaint at{' '}
                <a
                  href="https://cybercrime.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--satark-trust-blue)] hover:underline"
                >
                  <span>cybercrime.gov.in</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                .
              </p>
            </div>
            <div className="p-4 bg-[var(--satark-paper-muted)] rounded-lg border border-[var(--satark-border)] space-y-1.5">
              <p className="text-[11px] font-mono uppercase font-bold text-[var(--satark-trust-blue)]">
                Suspected Communication / No Loss
              </p>
              <p className="font-bold text-sm text-[var(--satark-ink)]">DoT Chakshu Facility</p>
              <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed">
                Report suspected fraud calls, WhatsApp messages, or SMS via Chakshu at{' '}
                <a
                  href="https://sancharsaathi.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--satark-trust-blue)] hover:underline"
                >
                  <span>sancharsaathi.gov.in</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                .
              </p>
            </div>
          </div>
        </PaperSurface>

        {/* CTA footer */}
        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--satark-border)]">
          <p className="text-xs text-[var(--satark-ink-muted)]">
            Explore the seeded desk or run a zero-retention live check on your own artifacts.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              to="/check"
              variant="secondary"
              size="md"
              icon={<UploadCloud className="w-4 h-4 text-[var(--satark-signal-orange)]" />}
            >
              New Live Case
            </Button>
            <Button
              to="/demo"
              variant="primary"
              size="md"
              icon={<Play className="w-3.5 h-3.5 fill-current text-[var(--satark-signal-orange)]" />}
            >
              Launch Seeded Demo Case
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
