import React, { useState, useEffect } from 'react';
import { ExternalLink, CheckSquare, Square, HelpCircle } from 'lucide-react';
import { Assessment, Contradiction, EvidenceFieldAnchor, RiskLevel } from '@satark/contracts';
import { DemoFixtureData } from '../../demo/fixtures/digitalArrestCase.js';
import { Badge } from '../../../components/ui/Badge.js';
import { PaperSurface } from '../../../components/ui/PaperSurface.js';

interface IntelligenceRailProps {
  assessment: Assessment;
  contradictions: Contradiction[];
  safeActions: DemoFixtureData['safeActions'];
  onSelectEvidenceById: (id: string, anchor?: EvidenceFieldAnchor) => void;
  resetKey?: number | undefined;
}

function getAssessmentStyle(riskLevel: RiskLevel) {
  switch (riskLevel) {
    case 'high_risk_pause':
      return {
        borderClass: 'border-l-4 border-l-[var(--satark-danger)] border-[var(--satark-danger-border)]',
        labelColor: 'text-[var(--satark-danger)]',
        badgeVariant: 'danger' as const,
        badgeLabel: 'High risk — pause before paying',
      };
    case 'caution':
      return {
        borderClass:
          'border-l-4 border-l-[var(--satark-caution-amber)] border-[var(--satark-caution-amber-border)]',
        labelColor: 'text-[var(--satark-caution-amber)]',
        badgeVariant: 'caution' as const,
        badgeLabel: 'Caution — verify offline',
      };
    case 'low_concern':
      return {
        borderClass:
          'border-l-4 border-l-[var(--satark-verified-green)] border-[var(--satark-verified-green-border)]',
        labelColor: 'text-[var(--satark-verified-green)]',
        badgeVariant: 'verified' as const,
        badgeLabel: 'Low concern',
      };
    case 'insufficient_evidence':
    default:
      return {
        borderClass: 'border-l-4 border-l-[var(--satark-border-strong)] border-[var(--satark-border)]',
        labelColor: 'text-[var(--satark-ink-muted)]',
        badgeVariant: 'default' as const,
        badgeLabel: 'Insufficient evidence',
      };
  }
}

export const IntelligenceRail: React.FC<IntelligenceRailProps> = ({
  assessment,
  contradictions,
  safeActions,
  onSelectEvidenceById,
  resetKey = 0,
}) => {
  const [completedActions, setCompletedActions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setCompletedActions({});
  }, [resetKey, assessment.caseId]);

  const toggleAction = (id: string) => {
    setCompletedActions((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const style = getAssessmentStyle(assessment.riskLevel);

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Risk Assessment Card */}
      <PaperSurface
        variant="sheet"
        padding="md"
        className={`bg-white ${style.borderClass} space-y-3`}
      >
        <div className="space-y-2">
          <span className={`text-[10px] font-mono uppercase tracking-wider font-bold block ${style.labelColor}`}>
            Intelligence Assessment
          </span>
          <div>
            <Badge variant={style.badgeVariant} size="sm" className="max-w-full whitespace-normal leading-snug text-left">
              {style.badgeLabel}
            </Badge>
          </div>
        </div>

        <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed font-sans">
          {assessment.summary}
        </p>

        {/* Factor Breakdown */}
        {assessment.factorBreakdown.length > 0 && (
          <div className="space-y-2 pt-2.5 border-t border-[var(--satark-border-subtle)]">
            <span className="text-[11px] font-mono font-semibold text-[var(--satark-ink-muted)] block">
              Transparent Factor Model
            </span>
            <div className="space-y-1.5">
              {assessment.factorBreakdown.map((factor, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-[var(--satark-paper-muted)]/75 border border-[var(--satark-border-subtle)] text-[11px] space-y-1"
                >
                  <div className="flex items-start justify-between gap-2 font-mono">
                    <span className="font-semibold text-[var(--satark-ink)] leading-snug">
                      {factor.factorName}
                    </span>
                    <span className="text-[var(--satark-danger)] font-bold shrink-0 tabular-nums">
                      +{factor.weight.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--satark-ink-secondary)] leading-snug">
                    {factor.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Unknowns / Honest Gaps */}
        {assessment.unknowns && assessment.unknowns.length > 0 && (
          <div className="pt-2.5 border-t border-[var(--satark-border-subtle)] space-y-1.5">
            <span className="text-[10px] font-mono text-[var(--satark-ink-muted)] flex items-center gap-1">
              <HelpCircle className="w-3 h-3 shrink-0" />
              <span>Unverified / Abstaining on:</span>
            </span>
            <ul className="text-[11px] text-[var(--satark-ink-secondary)] list-disc pl-4 space-y-1 font-mono break-words">
              {assessment.unknowns.map((u, i) => (
                <li key={i}>{u}</li>
              ))}
            </ul>
          </div>
        )}
      </PaperSurface>

      {/* 2. Cross-Modal Contradictions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-editorial text-base font-bold text-[var(--satark-ink)]">
            Detected Contradictions ({contradictions.length})
          </h3>
          <span className="text-[10px] font-mono text-[var(--satark-signal-orange-dark)] font-semibold whitespace-nowrap">
            Deterministic Rules
          </span>
        </div>

        {contradictions.length === 0 ? (
          <PaperSurface variant="subtle" padding="sm" className="text-xs text-[var(--satark-ink-secondary)]">
            No deterministic cross-modal contradictions triggered. Always verify unexpected demands
            independently.
          </PaperSurface>
        ) : (
          <div className="space-y-2.5">
            {contradictions.map((c) => (
              <PaperSurface
                key={c.id}
                variant="sheet"
                padding="sm"
                className="bg-white border-[var(--satark-border)] space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-mono text-[10px] font-bold text-[var(--satark-signal-orange-dark)] break-all">
                    {c.ruleCode}
                  </span>
                  <Badge variant={c.severity === 'critical' ? 'danger' : 'signal'} size="sm">
                    {c.severity}
                  </Badge>
                </div>

                <p className="text-xs text-[var(--satark-ink-secondary)] leading-relaxed">
                  {c.explanation}
                </p>

                {/* Source anchors */}
                <div className="pt-2 border-t border-[var(--satark-border-subtle)] flex flex-wrap gap-1.5">
                  {c.leftRef && (
                    <button
                      type="button"
                      onClick={() =>
                        onSelectEvidenceById(c.leftRef!.evidenceId, c.leftRef!.fieldAnchor)
                      }
                      className="inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-md bg-[var(--satark-paper-muted)] hover:bg-[var(--satark-border-subtle)] text-[var(--satark-ink)] border border-[var(--satark-border)] transition-colors cursor-pointer"
                    >
                      <span>Anchor 1: {c.leftRef.fieldAnchor || c.leftRef.sourceType}</span>
                      <ExternalLink className="w-2.5 h-2.5 text-[var(--satark-ink-muted)] shrink-0" />
                    </button>
                  )}
                  {c.rightRef && (
                    <button
                      type="button"
                      onClick={() =>
                        onSelectEvidenceById(c.rightRef!.evidenceId, c.rightRef!.fieldAnchor)
                      }
                      className="inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-md bg-[var(--satark-paper-muted)] hover:bg-[var(--satark-border-subtle)] text-[var(--satark-ink)] border border-[var(--satark-border)] transition-colors cursor-pointer"
                    >
                      <span>Anchor 2: {c.rightRef.fieldAnchor || c.rightRef.sourceType}</span>
                      <ExternalLink className="w-2.5 h-2.5 text-[var(--satark-ink-muted)] shrink-0" />
                    </button>
                  )}
                </div>
              </PaperSurface>
            ))}
          </div>
        )}
      </div>

      {/* 3. Safe Next Actions Checklist */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-editorial text-base font-bold text-[var(--satark-ink)]">
            Protective Next Actions
          </h3>
          <span className="text-[10px] font-mono text-[var(--satark-trust-blue)] font-semibold whitespace-nowrap">
            Checklist
          </span>
        </div>

        <div className="space-y-2">
          {safeActions.map((action) => {
            const isDone = !!completedActions[action.id];
            const isImmediate = action.priority === 'immediate';

            return (
              <div
                key={action.id}
                role="checkbox"
                aria-checked={isDone}
                tabIndex={0}
                onClick={() => toggleAction(action.id)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    toggleAction(action.id);
                  }
                }}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--satark-ink)] ${
                  isDone
                    ? 'bg-[var(--satark-paper-muted)]/60 border-[var(--satark-border-subtle)] opacity-75'
                    : isImmediate
                      ? 'bg-white border-l-4 border-l-[var(--satark-danger)] border-[var(--satark-danger-border)]'
                      : 'bg-white border-[var(--satark-border)] hover:border-[var(--satark-border-strong)]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="shrink-0 mt-0.5 text-[var(--satark-ink)]">
                    {isDone ? (
                      <CheckSquare className="w-4 h-4 text-[var(--satark-verified-green)]" />
                    ) : (
                      <Square className="w-4 h-4 text-[var(--satark-ink-muted)]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span
                        className={`text-xs font-bold leading-snug ${
                          isDone
                            ? 'line-through text-[var(--satark-ink-muted)]'
                            : 'text-[var(--satark-ink)]'
                        }`}
                      >
                        {action.title}
                      </span>
                      <span
                        className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded whitespace-nowrap ${
                          action.priority === 'immediate'
                            ? 'bg-[var(--satark-danger-light)] text-[var(--satark-danger)] font-bold'
                            : 'bg-[var(--satark-paper-muted)] text-[var(--satark-ink-muted)]'
                        }`}
                      >
                        {action.priority}
                      </span>
                    </div>

                    <p className="text-[11px] text-[var(--satark-ink-secondary)] leading-relaxed">
                      {action.instruction}
                    </p>

                    {action.link && (
                      <a
                        href={action.link}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[var(--satark-trust-blue)] hover:underline pt-1"
                      >
                        <span>{action.linkLabel || 'Open Official Portal'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
