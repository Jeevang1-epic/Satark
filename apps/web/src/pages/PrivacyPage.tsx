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
} from 'lucide-react';
import { PaperSurface } from '../components/ui/PaperSurface';
import { Button } from '../components/ui/Button';
import { InkUnderline } from '../components/doodles/InkUnderline';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="py-12 md:py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Back button */}
      <div className="mb-8">
        <Button to="/" variant="ghost" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
          Back to Overview
        </Button>
      </div>

      {/* Header */}
      <div className="space-y-4 mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--satark-trust-blue-light)] border border-[var(--satark-trust-blue-border)] text-xs font-mono font-medium text-[var(--satark-trust-blue)]">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Privacy &amp; Security Architecture</span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[var(--satark-ink)]">
          Privacy, Security &amp;{' '}
          <span className="relative inline-block">
            Evidence Trust
            <InkUnderline
              color="var(--satark-trust-blue)"
              variant="double"
              className="absolute -bottom-2 left-0 w-full"
            />
          </span>
        </h1>
        <p className="text-base sm:text-lg text-[var(--satark-ink-secondary)] leading-relaxed">
          Satark is built on the principle that helping people survive fraud should never require
          sacrificing their privacy or digital autonomy.
        </p>
      </div>

      {/* Privacy Guarantees */}
      <div className="space-y-8">
        {/* Section 1: Zero Raw Evidence Logging */}
        <PaperSurface variant="sheet" padding="lg" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[var(--satark-paper-muted)] text-[var(--satark-trust-blue)]">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="font-editorial text-2xl font-bold text-[var(--satark-ink)]">
              1. Zero Raw Evidence Logging
            </h2>
          </div>
          <p className="text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
            When you analyze suspected scam evidence (audio clips, screenshots, PDF notices, or QR
            payment codes), the raw binary payloads are stored in an encrypted, user-owned workspace
            session. Our API logs strictly redact:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono text-[var(--satark-ink)] bg-[var(--satark-paper-muted)]/60 p-4 rounded-lg">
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
            <div className="p-2.5 rounded-lg bg-[var(--satark-paper-muted)] text-[var(--satark-verified-green)]">
              <Eye className="w-6 h-6" />
            </div>
            <h2 className="font-editorial text-2xl font-bold text-[var(--satark-ink)]">
              2. Source-Grounded Reasoning
            </h2>
          </div>
          <p className="text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
            Satark does not output ungrounded risk percentages or arbitrary scores. Every detected
            contradiction links back directly to the source artifact:
          </p>
          <div className="space-y-2 text-xs text-[var(--satark-ink-secondary)]">
            <p>
              &bull; <strong>Deterministic Proofs:</strong> QR code parsing and UPI handle
              extraction use deterministic regex/decoders with zero hallucinations.
            </p>
            <p>
              &bull; <strong>Claim Verification:</strong> Extracted organizational claims are
              directly highlighted alongside the beneficiary name registered on the UPI payment
              network.
            </p>
          </div>
        </PaperSurface>

        {/* Section 3: Human Autonomy Guardrail */}
        <PaperSurface variant="sheet" padding="lg" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[var(--satark-paper-muted)] text-[var(--satark-caution-amber)]">
              <Database className="w-6 h-6" />
            </div>
            <h2 className="font-editorial text-2xl font-bold text-[var(--satark-ink)]">
              3. Human in Complete Control
            </h2>
          </div>
          <p className="text-sm text-[var(--satark-ink-secondary)] leading-relaxed">
            Satark is an evidence intelligence advisor, not an automated financial gatekeeper:
          </p>
          <ul className="space-y-2 text-xs text-[var(--satark-ink-secondary)] list-disc pl-5">
            <li>
              We do not freeze bank accounts, execute transactions, or contact law enforcement
              automatically.
            </li>
            <li>
              We provide clear, actionable emergency checklists so you or your family can
              independently verify claims before making high-stakes financial decisions.
            </li>
          </ul>
        </PaperSurface>

        {/* Section 4: Emergency Contacts */}
        <PaperSurface
          variant="dossier"
          padding="lg"
          className="bg-[var(--satark-paper-pure)] space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[var(--satark-signal-orange-light)] text-[var(--satark-signal-orange)]">
              <FileText className="w-6 h-6" />
            </div>
            <h2 className="font-editorial text-xl font-bold text-[var(--satark-ink)]">
              Official Fraud Reporting Authorities
            </h2>
          </div>
          <p className="text-xs text-[var(--satark-ink-secondary)]">
            Satark provides structured advisory evidence dossiers and does not submit complaints
            automatically. If you encounter scam communications or cybercrime, report manually via
            the appropriate official channel:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3.5 bg-[var(--satark-paper-muted)] rounded-lg border border-[var(--satark-border-subtle)] space-y-1">
              <p className="text-[11px] uppercase font-bold text-[var(--satark-signal-orange)]">
                Money Transferred / Incident Occurred
              </p>
              <p className="font-bold text-sm text-[var(--satark-ink)]">
                National Cyber Crime Helpline (1930)
              </p>
              <p className="text-xs text-[var(--satark-ink-secondary)] font-sans">
                Dial 1930 immediately or file a report at{' '}
                <span className="font-mono text-[var(--satark-trust-blue)]">cybercrime.gov.in</span>
                .
              </p>
            </div>
            <div className="p-3.5 bg-[var(--satark-paper-muted)] rounded-lg border border-[var(--satark-border-subtle)] space-y-1">
              <p className="text-[11px] uppercase font-bold text-[var(--satark-trust-blue)]">
                Suspected Communication / No Loss
              </p>
              <p className="font-bold text-sm text-[var(--satark-ink)]">DoT Chakshu Facility</p>
              <p className="text-xs text-[var(--satark-ink-secondary)] font-sans">
                Report suspected fraud calls/SMS through the Chakshu facility at{' '}
                <span className="font-mono text-[var(--satark-trust-blue)]">
                  sancharsaathi.gov.in
                </span>
                .
              </p>
            </div>
          </div>
        </PaperSurface>

        {/* CTA banner */}
        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--satark-border)]">
          <p className="text-xs text-[var(--satark-ink-muted)]">
            Ready to inspect the seeded evidence intelligence workspace?
          </p>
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
  );
};
