import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, Loader2 } from 'lucide-react';
import type {
  Case,
  EvidenceItem,
  Analysis,
  Finding,
  Contradiction,
  Assessment,
} from '@satark/contracts';
import { Header } from '../components/layout/Header.js';
import { EvidenceWorkspace } from '../features/workspace/components/EvidenceWorkspace.js';
import type {
  DemoFixtureData,
  RichEvidenceItem,
} from '../features/demo/fixtures/digitalArrestCase.js';
import { fetchLiveCase } from '../lib/api.js';

export function LiveCasePage() {
  const { caseId } = useParams<{ caseId: string }>();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [caseRecord, setCaseRecord] = useState<Case | null>(null);
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>([]);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  useEffect(() => {
    async function loadCase() {
      if (!caseId) return;
      setLoading(true);
      setError(null);

      try {
        const result = await fetchLiveCase(caseId);
        setCaseRecord(result.case);
        setEvidenceItems(result.evidenceItems);
        setAnalysis(result.analysis ?? null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to retrieve live case.');
      } finally {
        setLoading(false);
      }
    }

    void loadCase();
  }, [caseId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--satark-canvas)] flex flex-col font-sans">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--satark-signal-orange)]" />
          <p className="text-sm font-mono text-[var(--satark-ink-secondary)]">
            Loading private case and evidence data...
          </p>
        </div>
      </div>
    );
  }

  if (error || !caseRecord) {
    return (
      <div className="min-h-screen bg-[var(--satark-canvas)] flex flex-col font-sans">
        <Header />
        <main className="flex-1 max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 mb-6 flex items-start gap-3 text-left">
            <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-semibold">Case Access Restricted or Unavailable</h2>
              <p className="text-sm mt-1">{error || 'The requested case could not be located.'}</p>
            </div>
          </div>
          <Link
            to="/check"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--satark-signal-orange)] text-white font-medium text-sm hover:opacity-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Evidence Ingestion</span>
          </Link>
        </main>
      </div>
    );
  }

  // Derive risk assessment from findings and contradictions
  const findings: Finding[] = analysis?.findings || [];
  const contradictions: Contradiction[] = analysis?.contradictions || [];
  const hasCriticalContradiction = contradictions.some((c) => c.severity === 'critical');

  const assessment: Assessment = {
    id: crypto.randomUUID(),
    caseId: caseRecord.id,
    riskLevel: hasCriticalContradiction
      ? 'high_risk_pause'
      : findings.length > 0
        ? 'caution'
        : 'insufficient_evidence',
    summary:
      analysis?.status === 'completed'
        ? hasCriticalContradiction
          ? 'Critical identity mismatch detected between claimed authority and payment beneficiary.'
          : 'Live multimodal analysis completed without direct identity contradictions.'
        : 'Analysis incomplete or pending.',
    factorBreakdown: [],
    unknowns: analysis?.unknowns || [],
    createdAt: analysis?.createdAt || caseRecord.createdAt,
  };

  // Convert evidence items for rich workspace format
  const workspaceEvidence: RichEvidenceItem[] = evidenceItems.map((item) => {
    const modality = item.modality || item.kind;
    return {
      ...item,
      kind: modality,
      modality,
      title: item.originalName,
      subtitle: `${modality.toUpperCase()} Evidence \u2022 ${(Number(item.byteSize || item.sizeBytes || 0) / 1024).toFixed(1)} KB`,
      sourceLabel: item.originalName,
      details: {
        decodedUpiUri: item.clientQrPayload ?? undefined,
      },
    };
  });

  const liveFixture: DemoFixtureData = {
    caseRecord,
    evidenceItems: workspaceEvidence,
    findings,
    contradictions,
    assessment,
    report: {
      id: crypto.randomUUID(),
      caseId: caseRecord.id,
      version: 1,
      redactionProfile: {
        maskPhone: true,
        maskUPI: true,
        maskAccount: true,
        maskNames: false,
      },
      sections: [
        {
          title: 'Executive Summary',
          summary: assessment.summary,
          body: 'This report documents findings and contradiction analysis performed across uploaded evidence items.',
        },
      ],
      createdAt: analysis?.createdAt || caseRecord.createdAt,
    },
    safeActions: [
      {
        id: 'action-1',
        priority: 'immediate',
        title: 'Do Not Transfer Funds',
        instruction: 'Do not pay any amount to individual bank accounts or personal VPAs.',
      },
      {
        id: 'action-2',
        priority: 'reporting',
        title: 'Report Incident to Cyber Crime Portal',
        instruction:
          'Submit evidence dossier to National Cyber Crime Reporting Portal (cybercrime.gov.in / dial 1930).',
        link: 'https://cybercrime.gov.in',
        linkLabel: 'Visit 1930 Portal',
      },
    ],
  };

  return (
    <EvidenceWorkspace
      fixture={liveFixture}
      liveModeLabel={
        caseRecord.status === 'completed'
          ? 'Live case — persisted evidence and completed analysis'
          : caseRecord.status === 'failed'
            ? 'Live case — analysis failed'
            : 'Live case — awaiting analysis'
      }
    />
  );
}
