import React from 'react';
import { ShieldAlert, Lock, FileText, RotateCcw } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge.js';
import { Button } from '../../../components/ui/Button.js';

interface WorkspaceCommandBarProps {
  title: string;
  isDemo?: boolean | undefined;
  liveModeLabel?: string | undefined;
  onOpenDossier: () => void;
  onResetCase?: (() => void) | undefined;
}

export const WorkspaceCommandBar: React.FC<WorkspaceCommandBarProps> = ({
  title,
  isDemo = true,
  liveModeLabel,
  onOpenDossier,
  onResetCase,
}) => {
  return (
    <div className="border-b border-[var(--satark-border)] bg-[var(--satark-paper-elevated)] px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: Case Info */}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-editorial text-xl sm:text-2xl font-bold text-[var(--satark-ink)] tracking-tight">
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
                liveModeLabel.includes('completed')
                  ? 'verified'
                  : liveModeLabel.includes('failed')
                    ? 'danger'
                    : 'caution'
              }
              size="sm"
            >
              {liveModeLabel}
            </Badge>
          )}

          <Badge
            variant="danger"
            size="sm"
            icon={<ShieldAlert className="w-3.5 h-3.5 text-[var(--satark-danger)]" />}
          >
            High risk — pause before paying
          </Badge>
        </div>

        {/* Right: Actions & Privacy indicator */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-md bg-[var(--satark-trust-blue-light)] text-[var(--satark-trust-blue)] text-xs font-mono">
            <Lock className="w-3.5 h-3.5" />
            <span>Privacy Guard Active: Zero Raw PII Logged</span>
          </div>

          {onResetCase && (
            <Button
              variant="outline"
              size="sm"
              onClick={onResetCase}
              icon={<RotateCcw className="w-3.5 h-3.5" />}
              title="Reset Demo State"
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
