import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  FileText,
  Mic,
  QrCode,
  Building,
  UserCheck,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { Badge } from '../../../components/ui/Badge.js';

type PreviewTabId = 'whatsapp' | 'voice' | 'notice' | 'qr';

interface PreviewArtifact {
  id: PreviewTabId;
  shortLabel: string;
  title: string;
  meta: string;
  icon: React.ReactNode;
  tag: string;
  highlightNote: string;
  content: React.ReactNode;
}

export const EvidenceMockStack: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PreviewTabId>('whatsapp');

  const artifacts: PreviewArtifact[] = [
    {
      id: 'whatsapp',
      shortLabel: 'WhatsApp',
      title: 'WhatsApp Urgent Summons',
      meta: '10:42 AM · +91 98110 *****',
      icon: <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />,
      tag: 'Claimed Authority',
      highlightNote: 'Urgency + agency claim',
      content: (
        <p className="text-xs sm:text-[13px] text-[var(--satark-ink-secondary)] leading-relaxed">
          &ldquo;FINAL WARNING — Case #ND-4892/2026. This is{' '}
          <mark className="paper-highlight text-[var(--satark-ink)]">
            National Security Services
          </mark>
          . A non-bailable warrant is active. Pay the verification security bond of{' '}
          <mark className="bg-[var(--satark-signal-orange-light)] text-[var(--satark-signal-orange-dark)] px-1 rounded font-semibold">
            ₹18,500
          </mark>{' '}
          before 11:30 AM to avoid physical custody.&rdquo;
        </p>
      ),
    },
    {
      id: 'voice',
      shortLabel: 'Voice Note',
      title: 'Voice Note — DSP Sharma',
      meta: '0:42 sec · Coercion Signal',
      icon: <Mic className="w-3.5 h-3.5 text-[var(--satark-signal-orange)]" />,
      tag: 'Isolation Mandate',
      highlightNote: 'Digital Arrest script',
      content: (
        <div className="space-y-2">
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)] text-[11px] font-mono text-[var(--satark-ink-secondary)]">
            <span className="text-[var(--satark-signal-orange)] font-bold">0:18</span>
            <span className="tracking-tight text-[var(--satark-ink-muted)] truncate">
              &#9614;&#9613;&#9615;&#9612;&#9615;&#9614;&#9613;&#9615;&#9612;&#9614;&#9613;&#9615;
            </span>
            <span className="ml-auto text-[10px] text-[var(--satark-ink-muted)]">0:42</span>
          </div>
          <p className="text-xs sm:text-[13px] text-[var(--satark-ink-secondary)] leading-relaxed">
            &ldquo;You are{' '}
            <mark className="bg-[var(--satark-danger-light)] text-[var(--satark-danger)] px-1 rounded font-semibold">
              strictly prohibited from disconnecting
            </mark>{' '}
            or telling any family member. Transfer ₹18,500 to the QR sent on chat.&rdquo;
          </p>
        </div>
      ),
    },
    {
      id: 'notice',
      shortLabel: 'PDF Notice',
      title: 'Notice of Digital Custody.pdf',
      meta: '1 Page · Unverified Seal',
      icon: <FileText className="w-3.5 h-3.5 text-[var(--satark-trust-blue)]" />,
      tag: 'Fabricated Seal',
      highlightNote: 'Misuses Section 41A CrPC',
      content: (
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--satark-trust-blue)] font-semibold">
            OFFICIAL SUMMONS — CENTRAL CYBER CELL
          </p>
          <p className="text-xs sm:text-[13px] text-[var(--satark-ink-secondary)] leading-relaxed">
            &ldquo;Section 41A CrPC attachment order pending immediate clearance deposit of{' '}
            <strong className="text-[var(--satark-ink)]">Rs. 18,500/-</strong>. Failure to settle
            warrants immediate dispatch.&rdquo;
          </p>
        </div>
      ),
    },
    {
      id: 'qr',
      shortLabel: 'Payment QR',
      title: 'Decoded UPI Payment QR',
      meta: 'Deterministic URI Parse',
      icon: <QrCode className="w-3.5 h-3.5 text-[var(--satark-signal-orange)]" />,
      tag: 'Personal VPA',
      highlightNote: 'Routes to private savings account',
      content: (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-lg border border-[var(--satark-signal-orange-border)]">
          <div className="min-w-0">
            <p className="font-mono text-xs sm:text-sm font-bold text-[var(--satark-signal-orange-dark)] break-all">
              ravi.kumar1992@okicici
            </p>
            <p className="text-xs text-[var(--satark-ink-secondary)] mt-0.5">
              Registered Payee: <strong className="text-[var(--satark-ink)]">Ravi Kumar</strong>{' '}
              (Individual)
            </p>
          </div>
          <span className="font-mono font-bold text-sm text-[var(--satark-ink)] tabular-nums">
            ₹18,500.00
          </span>
        </div>
      ),
    },
  ];

  const current = artifacts.find((a) => a.id === activeTab) || artifacts[0]!;

  return (
    <div className="relative w-full">
      {/* Archival Desk Window */}
      <div className="rounded-2xl border border-[var(--satark-border-strong)] bg-[var(--satark-paper-elevated)] shadow-[0_12px_40px_rgba(23,22,20,0.09),0_2px_6px_rgba(23,22,20,0.04)] overflow-hidden">
        {/* Desk Window Top Bar */}
        <div className="px-4 sm:px-5 py-3 border-b border-[var(--satark-border)] bg-[var(--satark-canvas-subtle)]/80 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[var(--satark-signal-orange)] shrink-0" />
            <span className="font-mono text-[11px] font-semibold text-[var(--satark-ink)] truncate">
              Case #ND-4892 &bull; 4 Artifacts
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="demo" size="sm">
              Interactive Preview
            </Badge>
          </div>
        </div>

        {/* Interactive Evidence Modality Tabs */}
        <div
          role="tablist"
          aria-label="Preview case evidence artifacts"
          className="px-3 sm:px-4 pt-3 pb-2 border-b border-[var(--satark-border-subtle)] bg-[var(--satark-paper-elevated)] flex items-center gap-1.5 overflow-x-auto"
        >
          {artifacts.map((item) => {
            const selected = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  selected
                    ? 'bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] font-semibold border border-[var(--satark-border-strong)] shadow-xs'
                    : 'text-[var(--satark-ink-muted)] hover:text-[var(--satark-ink)] hover:bg-[var(--satark-paper-muted)] border border-transparent'
                }`}
              >
                {item.icon}
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Active Artifact Sheet */}
        <div className="p-4 sm:p-5 space-y-4 bg-[var(--satark-paper-pure)]">
          <div className="p-4 rounded-xl bg-[var(--satark-paper-elevated)] border border-[var(--satark-border)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 font-semibold text-[var(--satark-ink)]">
                {current.icon}
                <span>{current.title}</span>
              </div>
              <span className="font-mono text-[10px] text-[var(--satark-ink-muted)]">
                {current.meta}
              </span>
            </div>

            {current.content}

            <div className="pt-2 border-t border-[var(--satark-border-subtle)] flex items-center justify-between text-[11px]">
              <span className="font-mono text-[var(--satark-ink-muted)]">{current.tag}</span>
              <span className="font-annotation text-sm text-[var(--satark-signal-orange)] font-bold">
                {current.highlightNote}
              </span>
            </div>
          </div>

          {/* Core Cross-Modal Contradiction Visual Diagram */}
          <div className="p-4 rounded-xl bg-[var(--satark-signal-orange-light)]/55 border border-[var(--satark-signal-orange-border)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--satark-signal-orange-dark)]">
                Key Mismatch Revealed
              </span>
              <Link
                to="/demo"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--satark-ink)] hover:text-[var(--satark-signal-orange)] transition-colors"
              >
                <span>Inspect full desk</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-2.5">
              {/* Claimed Org */}
              <div className="p-3 rounded-lg bg-white border border-[var(--satark-border)] space-y-0.5">
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[var(--satark-trust-blue)] font-semibold">
                  <Building className="w-3 h-3 shrink-0" />
                  <span>Claimed Authority</span>
                </div>
                <p className="text-xs font-bold text-[var(--satark-ink)] leading-snug">
                  National Security Services
                </p>
                <p className="text-[11px] text-[var(--satark-ink-muted)]">
                  WhatsApp &amp; Notice PDF
                </p>
              </div>

              {/* Connector */}
              <div className="flex sm:flex-col items-center justify-center gap-1.5 py-0.5 px-1">
                <span className="w-7 h-7 rounded-full bg-[var(--satark-signal-orange)] text-white flex items-center justify-center shadow-xs shrink-0">
                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
                <span className="font-annotation text-sm font-bold text-[var(--satark-signal-orange-dark)] whitespace-nowrap leading-none">
                  does not match
                </span>
              </div>

              {/* Decoded Beneficiary */}
              <div className="p-3 rounded-lg bg-white border border-[var(--satark-signal-orange-border)] space-y-0.5">
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[var(--satark-signal-orange-dark)] font-semibold">
                  <UserCheck className="w-3 h-3 shrink-0" />
                  <span>UPI Recipient</span>
                </div>
                <p className="text-xs font-bold text-[var(--satark-ink)] leading-snug">
                  Ravi Kumar
                </p>
                <p className="font-mono text-[11px] text-[var(--satark-signal-orange-dark)] break-all">
                  ravi.kumar1992@okicici
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed">
              <strong className="text-[var(--satark-danger)]">High risk — pause before paying.</strong>{' '}
              Government agencies never collect bail or verification bonds via personal UPI handles.
            </p>
          </div>
        </div>
      </div>

      {/* Subtle Handwritten Editorial Note */}
      <div className="hidden sm:flex items-center justify-end mt-3 pr-2">
        <span className="font-annotation text-base text-[var(--satark-ink-muted)]">
          Not a guess &mdash; a grounded cross-modal comparison.
        </span>
      </div>
    </div>
  );
};
