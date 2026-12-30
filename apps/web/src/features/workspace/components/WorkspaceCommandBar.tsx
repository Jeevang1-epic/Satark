import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  Lock,
  FileText,
  RotateCcw,
} from 'lucide-react';
import type { RiskLevel } from '@satark/contracts';
import { Badge } from '../../../components/ui/Badge.js';
import { Button } from '../../../components/ui/Button.js';

interface WorkspaceCommandBarProps {
  title: string;
  isDemo?: boolean | undefined;
  liveModeLabel?: string | undefined;
  riskLevel?: RiskLevel | undefined;
  onOpenDossier: () => void;
  onResetCase?: (() => void) | undefined;
}

function getRiskBadgeConfig(riskLevel: RiskLevel) {
  switch (riskLevel) {
    case 'high_risk_pause':
      return {
        variant: 'danger' as const,
        label: 'High risk — pause before paying',
        icon: <ShieldAlert className="w-3.5 h-3.5 text-[var(--satark-danger)]" />,
      };
    case 'caution':
      return {
        variant: 'caution' as const,
        label: 'Caution — verify claims offline',
        icon: <AlertTriangle className="w-3.5 h-3.5 text-[var(--satark-caution-amber)]" />,
      };
    case 'low_concern':
      return {
        variant: 'verified' as const,
        label: 'Low concern — no mismatch found',
        icon: <ShieldCheck className="w-3.5 h-3.5 text-[var(--satark-verified-green)]" />,
      };
    case 'insufficient_evidence':
    default:
      return {
        variant: 'default' as const,
        label: 'Insufficient evidence — add more artifacts',
        icon: <HelpCircle className="w-3.5 h-3.5 text-[var(--satark-ink-muted)]" />,
      };
  }
}

export const WorkspaceCommandBar: React.FC<WorkspaceCommandBarProps> = ({
  title,
  isDemo = true,
  liveModeLabel,
  riskLevel = 'high_risk_pause',
  onOpenDossier,
  onResetCase,
}) => {
  const riskBadge = getRiskBadgeConfig(riskLevel);

  return (
    <div className="border-b border-[var(--satark-border)] bg-[var(--satark-paper-elevated)] px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="max-w-[90rem] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Case Title & Truthful Status Badges */}
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <h1 className="font-editorial text-xl sm:text-2xl font-bold text-[var(--satark-ink)] tracking-tight mr-1">
            {title}
          </h1>

          {isDemo && (
            <Badge variant="demo" size="sm">
              Seeded demo — no live analysis performed
            </Badge>
          )}

          {!isDemo && liveModeLabel && (
            <Badge
              variant={
                liveModeLabel.toLowerCase().includes('failed')
                  ? 'danger'
                  : liveModeLabel.toLowerCase().includes('deterministic')
                    ? 'caution'
                    : 'verified'
              }
              size="sm"
            >
              {liveModeLabel}
            </Badge>
          )}

          <Badge variant={riskBadge.variant} size="sm" icon={riskBadge.icon}>
            {riskBadge.label}
          </Badge>
        </div>

        {/* Right: Uniform Single-Line Actions & Privacy Pill */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--satark-trust-blue-light)] border border-[var(--satark-trust-blue-border)] text-[var(--satark-trust-blue)] text-[11px] font-mono whitespace-nowrap">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Zero Raw PII Logged</span>
          </div>

          {onResetCase && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onResetCase}
              icon={<RotateCcw className="w-3.5 h-3.5" />}
              title="Reset Workspace State"
            >
              Reset
            </Button>
          )}

          <Button
            variant="primary"
            size="sm"
            onClick={onOpenDossier}
            icon={<FileText className="w-3.5 h-3.5" />}
          >
            View Dossier
          </Button>
        </div>
      </div>
    </div>
  );
};
