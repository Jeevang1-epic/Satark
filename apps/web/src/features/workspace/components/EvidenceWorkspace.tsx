import React, { useState, useCallback } from 'react';
import { Layers, Eye, GitCompare, ShieldCheck } from 'lucide-react';
import { DemoFixtureData, RichEvidenceItem } from '../../demo/fixtures/digitalArrestCase';
import { WorkspaceCommandBar } from './WorkspaceCommandBar';
import { EvidenceNavigator } from './EvidenceNavigator';
import { EvidenceCanvas } from './EvidenceCanvas';
import { IntelligenceRail } from './IntelligenceRail';
import { DossierModal } from './DossierModal';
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

  const selectedItem: RichEvidenceItem | undefined =
    fixture.evidenceItems.find((item: RichEvidenceItem) => item.id === selectedEvidenceId) ||
    fixture.evidenceItems[0];

  const evidenceIds = {
    whatsappId: fixture.evidenceItems.find((i) => i.kind === 'text')?.id || '',
    audioId: fixture.evidenceItems.find((i) => i.kind === 'audio')?.id || '',
    noticeId: fixture.evidenceItems.find((i) => i.kind === 'pdf')?.id || '',
    qrId: fixture.evidenceItems.find((i) => i.kind === 'qr')?.id || '',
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

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col bg-[var(--satark-canvas)]">
      {/* Top Command Bar */}
      <WorkspaceCommandBar
        title={fixture.caseRecord.title}
        isDemo={fixture.caseRecord.mode === 'demo'}
        liveModeLabel={liveModeLabel}
        onOpenDossier={() => setIsDossierOpen(true)}
        onResetCase={onResetCase}
      />

      {/* Mobile Tab Bar (< md) */}
      <div className="md:hidden border-b border-[var(--satark-border)] bg-[var(--satark-paper-pure)] px-2 py-1.5 flex justify-around">
        <button
          onClick={() => setActiveMobileTab('evidence')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeMobileTab === 'evidence'
              ? 'bg-[var(--satark-paper-muted)] text-[var(--satark-ink)] font-bold'
              : 'text-[var(--satark-ink-muted)] hover:text-[var(--satark-ink)]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Evidence ({fixture.evidenceItems.length})</span>
        </button>

        <button
          onClick={() => setActiveMobileTab('inspection')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeMobileTab === 'inspection'
              ? 'bg-[var(--satark-paper-muted)] text-[var(--satark-ink)] font-bold'
              : 'text-[var(--satark-ink-muted)] hover:text-[var(--satark-ink)]'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Inspect</span>
        </button>

        <button
          onClick={() => setActiveMobileTab('mismatch')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeMobileTab === 'mismatch'
              ? 'bg-[var(--satark-danger-light)] text-[var(--satark-danger)] font-bold'
              : 'text-[var(--satark-ink-muted)] hover:text-[var(--satark-ink)]'
          }`}
        >
          <GitCompare className="w-3.5 h-3.5" />
          <span>Mismatch</span>
        </button>

        <button
          onClick={() => setActiveMobileTab('actions')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeMobileTab === 'actions'
              ? 'bg-[var(--satark-trust-blue-light)] text-[var(--satark-trust-blue)] font-bold'
              : 'text-[var(--satark-ink-muted)] hover:text-[var(--satark-ink)]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Actions</span>
        </button>
      </div>

      {/* Main Workspace Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {/* Desktop 3-Column Layout */}
        <div className="hidden md:grid grid-cols-12 gap-6 items-start">
          {/* Left Rail: Evidence Navigator (3 cols) */}
          <div className="col-span-3 sticky top-4">
            <EvidenceNavigator
              items={fixture.evidenceItems}
              selectedId={selectedItem?.id || ''}
              onSelectItem={(id) => {
                setSelectedEvidenceId(id);
                setHighlightedAnchor(null);
              }}
            />
          </div>

          {/* Center Canvas: Evidence & Mismatch Viewers (6 cols) */}
          <div className="col-span-6 space-y-6">
            {selectedItem ? (
              <EvidenceCanvas
                selectedItem={selectedItem}
                highlightedAnchor={highlightedAnchor}
                onNavigateToSource={handleNavigateToSource}
                onReturnToContradiction={handleReturnToContradiction}
                evidenceIds={evidenceIds}
                contradictions={fixture.contradictions}
              />
            ) : (
              <div className="p-8 text-center text-sm font-mono text-[var(--satark-ink-secondary)] bg-[var(--satark-paper-pure)] rounded-xl border border-[var(--satark-border)]">
                No evidence artifacts uploaded for this case yet.
              </div>
            )}
          </div>

          {/* Right Rail: Intelligence & Safe Actions (3 cols) */}
          <div className="col-span-3 sticky top-4 max-h-[calc(100vh-140px)] overflow-y-auto pr-1">
            <IntelligenceRail
              assessment={fixture.assessment}
              contradictions={fixture.contradictions}
              safeActions={fixture.safeActions}
              onSelectEvidenceById={handleSelectEvidenceById}
            />
          </div>
        </div>

        {/* Mobile Single-Column Responsive View */}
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
              highlightedAnchor={highlightedAnchor}
              onNavigateToSource={handleNavigateToSource}
              onReturnToContradiction={handleReturnToContradiction}
              evidenceIds={evidenceIds}
              contradictions={fixture.contradictions}
            />
          )}

          {activeMobileTab === 'mismatch' && selectedItem && (
            <EvidenceCanvas
              selectedItem={selectedItem}
              showMismatchOnly
              highlightedAnchor={highlightedAnchor}
              onNavigateToSource={handleNavigateToSource}
              onReturnToContradiction={handleReturnToContradiction}
              evidenceIds={evidenceIds}
              contradictions={fixture.contradictions}
            />
          )}

          {activeMobileTab === 'actions' && (
            <IntelligenceRail
              assessment={fixture.assessment}
              contradictions={fixture.contradictions}
              safeActions={fixture.safeActions}
              onSelectEvidenceById={handleSelectEvidenceById}
            />
          )}
        </div>
      </div>

      {/* Dossier Modal */}
      <DossierModal
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        fixture={fixture}
      />
    </div>
  );
};
