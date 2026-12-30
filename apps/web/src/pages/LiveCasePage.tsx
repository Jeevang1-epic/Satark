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
  StructuredExtractedEvidence,
} from '@satark/contracts';

import { EvidenceWorkspace } from '../features/workspace/components/EvidenceWorkspace.js';
import type {
  DemoFixtureData,
  RichEvidenceItem,
} from '../features/demo/fixtures/digitalArrestCase.js';
import { fetchLiveCase, getEvidenceAccessUrl } from '../lib/api.js';
import { getEphemeralCase } from '../lib/ephemeralStore.js';

export function LiveCasePage() {
  const { caseId } = useParams<{ caseId: string }>();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [caseRecord, setCaseRecord] = useState<Case | null>(null);
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>([]);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [extracted, setExtracted] = useState<StructuredExtractedEvidence | undefined>(undefined);
  const [artifactExcerpts, setArtifactExcerpts] = useState<Record<string, string>>({});
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [executionMode, setExecutionMode] = useState<
    'vault' | 'ephemeral_gemini' | 'ephemeral_deterministic' | 'local_deterministic'
  >('vault');

  useEffect(() => {
    let active = true;

    async function loadCase() {
      if (!caseId) return;
      setLoading(true);
      setError(null);

      // 1. Check Ephemeral / Local Case Store First
      const ephemeral = getEphemeralCase(caseId);
      if (ephemeral) {
        if (!active) return;
        setCaseRecord(ephemeral.case);
        setEvidenceItems(ephemeral.evidenceItems);
        setAnalysis(ephemeral.analysis);
        setExtracted(ephemeral.extracted);
        setArtifactExcerpts(ephemeral.artifactExcerpts || {});
        setPreviewUrls(ephemeral.previewUrls || {});
        setExecutionMode(ephemeral.executionMode);
        setLoading(false);
        return;
      }

      // 2. Otherwise fetch from Persisted Private Vault API
      try {
        const result = await fetchLiveCase(caseId);
        if (!active) return;
        setCaseRecord(result.case);
        setEvidenceItems(result.evidenceItems);
        setAnalysis(result.analysis ?? null);
        setExecutionMode('vault');

        // Resolve signed preview URLs for persisted images, audio, and PDFs
        const urlEntries = await Promise.all(
          result.evidenceItems.map(async (item) => {
            try {
              const res = await getEvidenceAccessUrl(item.id);
              return [item.id, res.signedUrl] as const;
            } catch {
              return [item.id, ''] as const;
            }
          }),
        );
        if (!active) return;
        const resolvedUrls: Record<string, string> = {};
        for (const [id, url] of urlEntries) {
          if (url) resolvedUrls[id] = url;
        }
        setPreviewUrls(resolvedUrls);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to retrieve live case.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadCase();
    return () => {
      active = false;
    };
  }, [caseId]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--satark-signal-orange)]" />
        <p className="text-sm font-mono text-[var(--satark-ink-secondary)]">
          Loading private case and evidence desk&hellip;
        </p>
      </div>
    );
  }

  if (error || !caseRecord) {
    return (
      <div className="flex-1 max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="p-5 rounded-xl bg-[var(--satark-danger-light)] border border-[var(--satark-danger-border)] text-[var(--satark-danger)] mb-6 flex items-start gap-3 text-left">
          <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-semibold">Case Access Restricted or Unavailable</h2>
            <p className="text-sm mt-1">{error || 'The requested case could not be located.'}</p>
          </div>
        </div>
        <Link
          to="/check"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--satark-ink)] text-[#FAF7F0] font-medium text-sm hover:bg-[#2a2824]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Evidence Ingestion</span>
        </Link>
      </div>
    );
  }

  const findings: Finding[] = analysis?.findings || [];
  const contradictions: Contradiction[] = analysis?.contradictions || [];
  const hasCriticalContradiction = contradictions.some((c) => c.severity === 'critical');
  const hasAnyContradiction = contradictions.length > 0;

  const factorBreakdown: Assessment['factorBreakdown'] = [];
  if (hasCriticalContradiction) {
    factorBreakdown.push({
      factorName: 'Claimed Authority vs Payment Beneficiary',
      weight: 4.0,
      direction: 'risk_increasing',
      explanation: 'Payment destination diverges from claimed official agency.',
      sourceEvidenceIds: evidenceItems.slice(0, 2).map((e) => e.id),
    });
  }
  if (findings.some((f) => f.category === 'coercion')) {
    factorBreakdown.push({
      factorName: 'Coercive Urgency / Digital Arrest Threat',
      weight: 3.0,
      direction: 'risk_increasing',
      explanation: 'Evidence contains arrest, isolation, or artificial deadline pressure.',
      sourceEvidenceIds: evidenceItems.slice(0, 1).map((e) => e.id),
    });
  }
  if (evidenceItems.some((e) => Boolean(e.clientQrPayload))) {
    factorBreakdown.push({
      factorName: 'Deterministic UPI QR Extraction',
      weight: 1.0,
      direction: 'risk_increasing',
      explanation: 'Payee VPA and name parsed deterministically from QR payload.',
      sourceEvidenceIds: evidenceItems.filter((e) => e.clientQrPayload).map((e) => e.id),
    });
  }

  const assessment: Assessment = {
    id: crypto.randomUUID(),
    caseId: caseRecord.id,
    riskLevel: hasCriticalContradiction
      ? 'high_risk_pause'
      : hasAnyContradiction || findings.length > 0
        ? 'caution'
        : 'insufficient_evidence',
    summary:
      extracted?.summary ||
      (analysis?.status === 'completed'
        ? hasCriticalContradiction
          ? 'Critical identity mismatch detected between claimed authority and payment beneficiary. Pause before transferring funds.'
          : 'Live multimodal analysis completed without direct identity contradictions.'
        : 'Analysis incomplete or pending.'),
    factorBreakdown,
    unknowns: analysis?.unknowns || [],
    createdAt: analysis?.createdAt || caseRecord.createdAt,
  };

  const claimedAgencyGlobal = extracted?.claimedOrganizations?.[0] || extracted?.statedAuthority || undefined;
  const demandedAmountGlobal = extracted?.paymentAmounts?.[0]?.replace(/^INR\s*/i, '') || undefined;

  const workspaceEvidence: RichEvidenceItem[] = evidenceItems.map((item) => {
    const modality = item.modality || item.kind;

    let vpa: string | undefined;
    let payeeName: string | undefined;
    let amount: string | undefined;
    let note: string | undefined;

    if (item.clientQrPayload) {
      try {
        const payloadStr = item.clientQrPayload.trim();
        if (payloadStr.toLowerCase().startsWith('upi://')) {
          const parsedUrl = new URL(payloadStr.replace(/^upi:\/\/pay/i, 'http://dummy.upi/pay'));
          vpa = parsedUrl.searchParams.get('pa') || undefined;
          payeeName = parsedUrl.searchParams.get('pn') || undefined;
          amount = parsedUrl.searchParams.get('am') || undefined;
          note = parsedUrl.searchParams.get('tn') || undefined;
        }
      } catch {
        // Safely ignore malformed URI params
      }
    }

    const itemFinding = findings.find((f) => f.sourceRefs?.some((r) => r.evidenceId === item.id));
    const excerpt = artifactExcerpts[item.id];

    return {
      ...item,
      kind: modality,
      modality,
      title: item.originalName,
      subtitle: `${modality.toUpperCase()} • ${(Number(item.byteSize || item.sizeBytes || 0) / 1024).toFixed(1)} KB`,
      sourceLabel:
        modality === 'qr'
          ? 'Payment QR'
          : modality === 'image'
            ? 'Screenshot'
            : modality === 'audio'
              ? 'Audio Recording'
              : modality === 'pdf'
                ? 'PDF Document'
                : 'Text Message',
      previewUrl: previewUrls[item.id],
      details: {
        decodedUpiUri: item.clientQrPayload ?? undefined,
        vpa: vpa || (modality === 'qr' ? extracted?.upiVpa || undefined : undefined),
        payeeName:
          payeeName || (modality === 'qr' ? extracted?.paymentBeneficiary || undefined : undefined),
        amount: amount || demandedAmountGlobal,
        note,
        documentText: excerpt || itemFinding?.detail || undefined,
        audioTranscript: excerpt || itemFinding?.detail || undefined,
        sender: extracted?.claimedPersons?.[0] || itemFinding?.title || item.originalName,
        claimedAgency: claimedAgencyGlobal || itemFinding?.title || undefined,
      },
    };
  });

  const dynamicSafeActions: DemoFixtureData['safeActions'] = [];
  const hasPaymentDemand = findings.some((f) => f.category === 'payment_demand');
  const hasCoercion = findings.some((f) => f.category === 'coercion');

  if (contradictions.some((c) => c.ruleCode === 'CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH')) {
    dynamicSafeActions.push({
      id: 'act-identity-mismatch',
      priority: 'immediate',
      title: 'Do Not Transfer Any Funds',
      instruction:
        'Detected a critical mismatch between the claimed official authority and the payment beneficiary. Do not scan or transfer money.',
    });
  } else if (hasPaymentDemand) {
    dynamicSafeActions.push({
      id: 'act-verify-payment',
      priority: 'immediate',
      title: 'Verify Payment Details Offline',
      instruction:
        'A payment is demanded. Confirm the recipient identity via official published channels before paying.',
    });
  }

  if (hasCoercion) {
    dynamicSafeActions.push({
      id: 'act-report-coercion',
      priority: 'reporting',
      title: 'Report Coercive Threats (1930 / Chakshu)',
      instruction:
        'Coercive language or arrest threats were detected. Report financial incidents at cybercrime.gov.in (Helpline 1930) or suspected communications on Chakshu.',
      link: 'https://cybercrime.gov.in',
      linkLabel: 'Visit cybercrime.gov.in',
    });
  }

  if (dynamicSafeActions.length === 0) {
    dynamicSafeActions.push({
      id: 'act-proceed-caution',
      priority: 'advisory',
      title: 'Verify Independently Before Acting',
      instruction:
        'No direct cross-modal contradictions triggered. Continue to verify sender identity offline before sharing personal information or funds.',
    });
  }

  const reportSections: DemoFixtureData['report']['sections'] = [
    {
      title: 'Executive Summary',
      summary: `${evidenceItems.length} artifact(s) analyzed`,
      body: assessment.summary,
    },
  ];

  if (contradictions.length > 0) {
    reportSections.push({
      title: 'Detected Contradictions',
      summary: `${contradictions.length} deterministic rule(s) triggered`,
      body: contradictions.map((c, idx) => `${idx + 1}. [${c.ruleCode}] ${c.explanation}`).join('\n'),
    });
  }

  if (findings.length > 0) {
    reportSections.push({
      title: 'Grounded Findings',
      summary: `${findings.length} extracted observation(s)`,
      body: findings.map((f, idx) => `${idx + 1}. ${f.title}: ${f.detail}`).join('\n'),
    });
  }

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
        maskUPI: false,
        maskAccount: true,
        maskNames: false,
      },
      sections: reportSections,
      createdAt: analysis?.createdAt || caseRecord.createdAt,
    },
    safeActions: dynamicSafeActions,
  };

  const liveModeLabel =
    executionMode === 'ephemeral_gemini'
      ? `Zero-retention live analysis (${analysis?.model || 'Gemini'})`
      : executionMode === 'ephemeral_deterministic'
        ? 'Zero-retention deterministic analysis (no LLM)'
        : executionMode === 'local_deterministic'
          ? 'Local deterministic analysis (offline — no LLM)'
          : caseRecord.status === 'completed'
            ? 'Persisted vault case — analysis completed'
            : caseRecord.status === 'failed'
              ? 'Persisted vault case — analysis failed'
              : 'Persisted vault case — awaiting analysis';

  return <EvidenceWorkspace fixture={liveFixture} liveModeLabel={liveModeLabel} />;
}
