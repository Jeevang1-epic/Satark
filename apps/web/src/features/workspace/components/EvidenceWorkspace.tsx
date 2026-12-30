import React, { useState, useCallback } from 'react';
import { Layers, Eye, GitCompare, ShieldCheck } from 'lucide-react';
import { DemoFixtureData, RichEvidenceItem } from '../../demo/fixtures/digitalArrestCase.js';
import { WorkspaceCommandBar } from './WorkspaceCommandBar.js';
import { EvidenceNavigator } from './EvidenceNavigator.js';
import { EvidenceCanvas } from './EvidenceCanvas.js';
import { IntelligenceRail } from './IntelligenceRail.js';
import { DossierModal } from './DossierModal.js';
import { EvidenceFieldAnchor } from '@satark/contracts';

interface EvidenceWorkspaceProps {
  fixture: DemoFixtureData;
  liveModeLabel?: string | undefined;
  onResetCase?: (() => void) | undefined;
}

type MobileTab = 'evidence' | 'inspection' | 'mismatch' | 'actions';

export const EvidenceWorkspace: React.FC<EvidenceWorkspaceProps> = ({
  fixture,
  liveModeLabel,
  onResetCase,
}) => {
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string>(
    fixture.evidenceItems[0]?.id || '',
  );
  const [highlightedAnchor, setHighlightedAnchor] = useState<EvidenceFieldAnchor | null>(null);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState<MobileTab>('inspection');
  const [resetVersion, setResetVersion] = useState(0);

  const selectedItem: RichEvidenceItem | undefined =
    fixture.evidenceItems.find((item: RichEvidenceItem) => item.id === selectedEvidenceId) ||
    fixture.evidenceItems[0];

  const evidenceIds = {
    whatsappId: fixture.evidenceItems.find((i) => i.kind === 'text')?.id || '',
    audioId: fixture.evidenceItems.find((i) => i.kind === 'audio')?.id || '',
    noticeId: fixture.evidenceItems.find((i) => i.kind === 'pdf')?.id || '',
    qrId: fixture.evidenceItems.find((i) => i.kind === 'qr')?.id || '',
    imageId: fixture.evidenceItems.find((i) => i.kind === 'image')?.id || '',
  };

  const handleSelectEvidenceById = useCallback((id: string, anchor?: EvidenceFieldAnchor) => {
    setSelectedEvidenceId(id);
    setHighlightedAnchor(anchor || null);
    setActiveMobileTab('inspection');
  }, []);

  const handleNavigateToSource = useCallback(
    (evidenceId: string, fieldAnchor?: EvidenceFieldAnchor) => {
      setSelectedEvidenceId(evidenceId);
      setHighlightedAnchor(fieldAnchor || null);
      setActiveMobileTab('inspection');
    },
    [],
  );

  const handleReturnToContradiction = useCallback(() => {
    setHighlightedAnchor(null);
    const element = document.getElementById('mismatch-comparison-root');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleFullReset = useCallback(() => {
    setSelectedEvidenceId(fixture.evidenceItems[0]?.id || '');
    setHighlightedAnchor(null);
    setIsDossierOpen(false);
    setActiveMobileTab('inspection');
    setResetVersion((v) => v + 1);
    onResetCase?.();
  }, [fixture.evidenceItems, onResetCase]);

  return (
    <div className="flex-1 flex flex-col bg-[var(--satark-canvas)]">
      {/* Top Case Command Bar */}
      <WorkspaceCommandBar
        title={fixture.caseRecord.title}
        isDemo={fixture.caseRecord.mode === 'demo'}
        liveModeLabel={liveModeLabel}
        riskLevel={fixture.assessment.riskLevel}
        onOpenDossier={() => setIsDossierOpen(true)}
        onResetCase={onResetCase ? handleFullReset : undefined}
      />

      {/* Mobile Tab Bar (< md), pinned cleanly below the 64px global header */}
      <div className="md:hidden sticky top-16 z-20 border-b border-[var(--satark-border)] bg-[var(--satark-paper-pure)]/95 backdrop-blur-sm px-2 py-2 flex items-center justify-between gap-1 overflow-x-auto">
        {(
          [
            {
              id: 'evidence' as const,
              label: `Files (${fixture.evidenceItems.length})`,
              icon: <Layers className="w-3.5 h-3.5 shrink-0" />,
              activeClass: 'bg-[var(--satark-ink)] text-[#FAF7F0]',
            },
            {
              id: 'inspection' as const,
              label: 'Inspect',
              icon: <Eye className="w-3.5 h-3.5 shrink-0" />,
              activeClass: 'bg-[var(--satark-ink)] text-[#FAF7F0]',
            },
            {
              id: 'mismatch' as const,
              label: 'Mismatch',
              icon: <GitCompare className="w-3.5 h-3.5 shrink-0" />,
              activeClass: 'bg-[var(--satark-danger-light)] text-[var(--satark-danger)] border border-[var(--satark-danger-border)]',
            },
            {
              id: 'actions' as const,
              label: 'Actions',
              icon: <ShieldCheck className="w-3.5 h-3.5 shrink-0" />,
              activeClass: 'bg-[var(--satark-trust-blue-light)] text-[var(--satark-trust-blue)] border border-[var(--satark-trust-blue-border)]',
            },
          ] as const
        ).map((tab) => {
          const active = activeMobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveMobileTab(tab.id)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? tab.activeClass
                  : 'text-[var(--satark-ink-secondary)] hover:bg-[var(--satark-paper-muted)]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Workspace Desk */}
      <div className="flex-1 max-w-[90rem] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Desktop & Tablet Layout: 2-column (md..xl) -> True 3-column Desk (xl+) with sticky top-20 clearing the 64px Header */}
        <div className="hidden md:grid md:grid-cols-[248px_minmax(0,1fr)] xl:grid-cols-[268px_minmax(0,1fr)_336px] gap-6 lg:gap-7 items-start">
          {/* Left Rail: Evidence Navigator (sticky clears 64px global header cleanly) */}
          <aside className="sticky top-20 self-start max-h-[calc(100dvh-6.5rem)] overflow-y-auto overscroll-contain satark-thin-scroll pr-1">
            <EvidenceNavigator
              items={fixture.evidenceItems}
              selectedId={selectedItem?.id || ''}
              onSelectItem={(id) => {
                setSelectedEvidenceId(id);
                setHighlightedAnchor(null);
              }}
            />
          </aside>

          {/* Center Canvas: Evidence Viewer & Mismatch Stage */}
          <section className="min-w-0 space-y-6">
            {selectedItem ? (
              <EvidenceCanvas
                selectedItem={selectedItem}
                allItems={fixture.evidenceItems}
                highlightedAnchor={highlightedAnchor}
                onNavigateToSource={handleNavigateToSource}
                onReturnToContradiction={handleReturnToContradiction}
                evidenceIds={evidenceIds}
                contradictions={fixture.contradictions}
                resetKey={resetVersion}
              />
            ) : (
              <div className="p-8 text-center text-sm font-mono text-[var(--satark-ink-secondary)] bg-[var(--satark-paper-pure)] rounded-xl border border-[var(--satark-border)]">
                No evidence artifacts uploaded for this case yet.
              </div>
            )}
          </section>

          {/* Right Rail: Intelligence & Safe Actions (full-width clean section on md..xl; sticky scrollable right rail on xl+) */}
          <aside className="md:col-span-2 xl:col-span-1 xl:sticky xl:top-20 xl:self-start xl:max-h-[calc(100dvh-9.5rem)] xl:overflow-y-auto xl:overscroll-contain satark-thin-scroll xl:pr-1.5 pb-4 min-w-0">
            <IntelligenceRail
              assessment={fixture.assessment}
              contradictions={fixture.contradictions}
              safeActions={fixture.safeActions}
              onSelectEvidenceById={handleSelectEvidenceById}
              resetKey={resetVersion}
            />
          </aside>
        </div>

        {/* Mobile Single-Column Guided View */}
        <div className="md:hidden space-y-6">
          {activeMobileTab === 'evidence' && (
            <EvidenceNavigator
              items={fixture.evidenceItems}
              selectedId={selectedItem?.id || ''}
              onSelectItem={(id) => {
                setSelectedEvidenceId(id);
                setHighlightedAnchor(null);
                setActiveMobileTab('inspection');
              }}
            />
          )}

          {activeMobileTab === 'inspection' && selectedItem && (
            <EvidenceCanvas
              selectedItem={selectedItem}
              allItems={fixture.evidenceItems}
              highlightedAnchor={highlightedAnchor}
              onNavigateToSource={handleNavigateToSource}
              onReturnToContradiction={handleReturnToContradiction}
              evidenceIds={evidenceIds}
              contradictions={fixture.contradictions}
              resetKey={resetVersion}
            />
          )}

          {activeMobileTab === 'mismatch' && selectedItem && (
            <EvidenceCanvas
              selectedItem={selectedItem}
              allItems={fixture.evidenceItems}
              showMismatchOnly
              highlightedAnchor={highlightedAnchor}
              onNavigateToSource={handleNavigateToSource}
              onReturnToContradiction={handleReturnToContradiction}
              evidenceIds={evidenceIds}
              contradictions={fixture.contradictions}
              resetKey={resetVersion}
            />
          )}

          {activeMobileTab === 'actions' && (
            <IntelligenceRail
              assessment={fixture.assessment}
              contradictions={fixture.contradictions}
              safeActions={fixture.safeActions}
              onSelectEvidenceById={handleSelectEvidenceById}
              resetKey={resetVersion}
            />
          )}
        </div>
      </div>

      {/* Native Accessible Dossier Dialog */}
      <DossierModal
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        fixture={fixture}
      />
    </div>
  );
};
