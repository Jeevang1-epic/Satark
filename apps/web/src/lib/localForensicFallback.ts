import {
  parseUpiUri,
  type EvidenceItem,
  type EvidenceModality,
  type Finding,
  type Contradiction,
  type StructuredExtractedEvidence,
} from '@satark/contracts';
import type { StoredEphemeralCase } from './ephemeralStore.js';

export interface LocalArtifactInput {
  file: File;
  qrPayload: string | null;
}

const AUTHORITY_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'National Security Services', regex: /national\s+security\s+services?/i },
  { label: 'Central Bureau of Investigation (CBI)', regex: /\b(cbi|central\s+bureau\s+of\s+investigation)\b/i },
  { label: 'Enforcement Directorate (ED)', regex: /\b(enforcement\s+directorate)\b/i },
  { label: 'Cyber Crime Cell / Police', regex: /\b(cyber\s*(?:crime|police|cell|investigation)|police\s+(?:department|verification|station)|delhi\s+police|mumbai\s+police)\b/i },
  { label: 'TRAI / Telecom Authority', regex: /\b(trai|telecom\s+regulatory\s+authority)\b/i },
  { label: 'Supreme Court / High Court', regex: /\b(supreme\s+court|high\s+court)\b/i },
  { label: 'Reserve Bank of India (RBI)', regex: /\b(reserve\s+bank\s+of\s+india|\brbi\b)\b/i },
];

const COERCION_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'Digital arrest threat', regex: /\bdigital\s+arrest\b/i },
  { label: 'Immediate arrest / warrant threat', regex: /\b(non[-\s]?bailable|arrest\s+warrant|physical\s+(?:custody|dispatch)|immediate\s+arrest)\b/i },
  { label: 'Secrecy / isolation order', regex: /\b(do\s+not\s+disconnect|inform(?:ing)?\s+any\s+family|strictly\s+prohibited|tell\s+no\s+one)\b/i },
  { label: 'Security bond / bail demand', regex: /\b(security\s+bond|statutory\s+bail|verification\s+(?:fee|deposit|penalty))\b/i },
];

const DEADLINE_REGEX =
  /\b(within\s+\d+\s*(?:minutes?|mins?|hours?|hrs?)|before\s+\d{1,2}:\d{2}\s*(?:am|pm)?|immediately|urgent(?:ly)?|final\s+warning)\b/gi;
const AMOUNT_REGEX = /(?:₹|rs\.?|inr)\s*([0-9][0-9,]*(?:\.\d{1,2})?)/gi;
const VPA_REGEX = /\b([a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,})\b/g;

async function sha256Hex(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return '0'.repeat(64);
}

function getModality(mimeType: string, hasQr: boolean): EvidenceModality {
  if (hasQr) return 'qr';
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType === 'application/pdf') return 'pdf';
  if (mimeType.startsWith('audio/')) return 'audio';
  return 'text';
}

/**
 * Pure client-side deterministic forensic analyzer used ONLY when the backend API is unreachable.
 * Honest provenance: never simulates LLM outputs; only extracts verifiable text + UPI protocol fields.
 */
export async function runLocalDeterministicCaseAnalysis(
  title: string,
  items: LocalArtifactInput[],
): Promise<StoredEphemeralCase> {
  const caseId = crypto.randomUUID();
  const ownerId = crypto.randomUUID();
  const now = new Date().toISOString();

  const evidenceItems: EvidenceItem[] = [];
  const artifactExcerpts: Record<string, string> = {};
  const previewUrls: Record<string, string> = {};

  const claimedOrganizations = new Set<string>();
  const coercionLanguage = new Set<string>();
  const deadlines = new Set<string>();
  const paymentAmounts = new Set<string>();
  let paymentBeneficiary: string | null = null;
  let upiVpa: string | null = null;
  let hasBinaryWithoutText = false;

  for (const entry of items) {
    const evidenceId = crypto.randomUUID();
    const modality = getModality(entry.file.type || 'text/plain', Boolean(entry.qrPayload));
    const sha256 = await sha256Hex(entry.file);

    evidenceItems.push({
      id: evidenceId,
      caseId,
      ownerId,
      kind: modality,
      modality,
      originalName: entry.file.name,
      mimeType: entry.file.type || 'text/plain',
      byteSize: entry.file.size,
      sizeBytes: entry.file.size,
      sha256,
      storagePath: null,
      clientQrPayload: entry.qrPayload,
      status: 'analyzed',
      createdAt: now,
    });

    if (
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function' &&
      (modality === 'image' || modality === 'qr' || modality === 'audio' || modality === 'pdf')
    ) {
      previewUrls[evidenceId] = URL.createObjectURL(entry.file);
    }

    let text = '';
    if (modality === 'text' || entry.file.type === 'text/plain') {
      text = await entry.file.text();
      artifactExcerpts[evidenceId] = text.slice(0, 4000);
    } else if (entry.qrPayload) {
      artifactExcerpts[evidenceId] = `Decoded QR Payload: ${entry.qrPayload}`;
    } else {
      hasBinaryWithoutText = true;
      artifactExcerpts[evidenceId] =
        `${entry.file.name} (${entry.file.type || 'binary'}) — connect API for Gemini OCR/audio transcription.`;
    }

    if (entry.qrPayload) {
      const parsed = parseUpiUri(entry.qrPayload);
      if (parsed) {
        if (parsed.pa && !upiVpa) upiVpa = parsed.pa;
        if (parsed.pn && !paymentBeneficiary) paymentBeneficiary = parsed.pn;
        if (parsed.am) paymentAmounts.add(`INR ${parsed.am}`);
      }
    }

    const combined = `${text}\n${entry.qrPayload || ''}`;
    for (const p of AUTHORITY_PATTERNS) {
      if (p.regex.test(combined)) claimedOrganizations.add(p.label);
    }
    for (const p of COERCION_PATTERNS) {
      if (p.regex.test(combined)) coercionLanguage.add(p.label);
    }
    for (const m of combined.matchAll(DEADLINE_REGEX)) {
      if (m[0]) deadlines.add(m[0].trim());
    }
    for (const m of combined.matchAll(AMOUNT_REGEX)) {
      if (m[1]) paymentAmounts.add(`INR ${m[1]}`);
    }
    for (const m of combined.matchAll(VPA_REGEX)) {
      const v = m[1];
      if (v && !v.endsWith('.com') && !v.endsWith('.in') && !upiVpa) {
        upiVpa = v;
      }
    }
  }

  const orgs = Array.from(claimedOrganizations);
  const coercionArr = Array.from(coercionLanguage);
  const deadlineArr = Array.from(deadlines);
  const amountArr = Array.from(paymentAmounts);

  const findings: Finding[] = [];
  const contradictions: Contradiction[] = [];

  const textSrc =
    evidenceItems.find((e) => e.kind === 'text' || e.kind === 'pdf' || e.kind === 'image') ||
    evidenceItems[0];
  const qrSrc = evidenceItems.find((e) => e.kind === 'qr' || e.clientQrPayload) || evidenceItems[0];

  if (orgs.length > 0 && textSrc) {
    findings.push({
      id: crypto.randomUUID(),
      caseId,
      category: 'authority_claim',
      title: 'Claimed Official Authority',
      detail: `Artifact text claims authority from: ${orgs.join(', ')}.`,
      basis: 'deterministic',
      severity: 'high',
      sourceRefs: [
        {
          evidenceId: textSrc.id,
          sourceType: textSrc.kind,
          fieldAnchor: 'claimedAgency',
          accessibleLabel: orgs[0]!,
          extractionMethod: 'deterministic',
          qualityLabel: 'verified',
        },
      ],
      createdAt: now,
    });
  }

  if ((upiVpa || paymentBeneficiary || amountArr.length > 0) && qrSrc) {
    findings.push({
      id: crypto.randomUUID(),
      caseId,
      category: 'payment_demand',
      title: 'Demanded Payment Beneficiary',
      detail: `Payment routed to ${paymentBeneficiary || 'Private Beneficiary'}${upiVpa ? ` (${upiVpa})` : ''}${amountArr.length > 0 ? ` — ${amountArr.join(', ')}` : ''}.`,
      basis: 'deterministic',
      severity: 'critical',
      sourceRefs: [
        {
          evidenceId: qrSrc.id,
          sourceType: qrSrc.kind,
          fieldAnchor: 'vpa',
          accessibleLabel: `${paymentBeneficiary || 'Private Beneficiary'}${upiVpa ? ` (${upiVpa})` : ''}`,
          extractionMethod: 'deterministic',
          qualityLabel: 'verified',
        },
      ],
      createdAt: now,
    });
  }

  if (coercionArr.length > 0 && textSrc) {
    findings.push({
      id: crypto.randomUUID(),
      caseId,
      category: 'coercion',
      title: 'Coercive Urgency & Arrest Threats',
      detail: `Detected coercion indicators: ${coercionArr.join('; ')}.`,
      basis: 'deterministic',
      severity: 'critical',
      sourceRefs: [
        {
          evidenceId: textSrc.id,
          sourceType: textSrc.kind,
          fieldAnchor: 'deadline',
          accessibleLabel: coercionArr[0]!,
          extractionMethod: 'deterministic',
          qualityLabel: 'verified',
        },
      ],
      createdAt: now,
    });
  }

  if (orgs[0] && (upiVpa || paymentBeneficiary) && textSrc && qrSrc) {
    const divergent =
      !paymentBeneficiary || !orgs[0].toLowerCase().includes(paymentBeneficiary.toLowerCase());
    if (divergent) {
      contradictions.push({
        id: crypto.randomUUID(),
        caseId,
        ruleCode: 'CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH',
        explanation:
          'The claimed authority and payment beneficiary do not match. High risk — pause before paying.',
        severity: 'critical',
        leftRef: {
          evidenceId: textSrc.id,
          sourceType: textSrc.kind,
          fieldAnchor: 'claimedAgency',
          accessibleLabel: orgs[0],
          extractionMethod: 'deterministic',
          qualityLabel: 'verified',
        },
        rightRef: {
          evidenceId: qrSrc.id,
          sourceType: qrSrc.kind,
          fieldAnchor: 'vpa',
          accessibleLabel: `${paymentBeneficiary || 'Private Beneficiary'}${upiVpa ? ` (${upiVpa})` : ''}`,
          extractionMethod: 'deterministic',
          qualityLabel: 'verified',
        },
        createdAt: now,
      });
    }
  }

  if (coercionArr.length > 0 && deadlineArr.length > 0 && (amountArr.length > 0 || upiVpa) && textSrc) {
    contradictions.push({
      id: crypto.randomUUID(),
      caseId,
      ruleCode: 'PAYMENT_DEADLINE_COERCION',
      explanation: `Coercive pressure (${coercionArr[0]}) paired with urgent deadline (${deadlineArr[0]}) to force payment.`,
      severity: 'high',
      leftRef: {
        evidenceId: textSrc.id,
        sourceType: textSrc.kind,
        fieldAnchor: 'deadline',
        accessibleLabel: `Urgent Deadline: ${deadlineArr[0]}`,
        extractionMethod: 'deterministic',
        qualityLabel: 'verified',
      },
      rightRef: {
        evidenceId: textSrc.id,
        sourceType: textSrc.kind,
        fieldAnchor: 'deadline',
        accessibleLabel: `Coercion Signal: ${coercionArr[0]}`,
        extractionMethod: 'deterministic',
        qualityLabel: 'verified',
      },
      createdAt: now,
    });
  }

  const unknowns = [
    'Backend API unreachable — ran strictly on-device deterministic text & UPI rules (no LLM).',
  ];
  if (hasBinaryWithoutText) {
    unknowns.push('Image/PDF/Audio binary contents require online Gemini multimodal extraction.');
  }

  const extracted: StructuredExtractedEvidence = {
    claimedOrganizations: orgs,
    claimedPersons: [],
    phoneNumbers: [],
    paymentAmounts: amountArr,
    deadlines: deadlineArr,
    coercionLanguage: coercionArr,
    paymentBeneficiary,
    upiVpa,
    statedAuthority: null,
    summary:
      contradictions.length > 0
        ? `Critical identity divergence flagged locally: claimed "${orgs[0]}" vs payment route "${paymentBeneficiary || upiVpa}".`
        : 'Local deterministic scan finished with no direct cross-modal mismatch parsed.',
    unknowns,
    artifactExcerpts: Object.entries(artifactExcerpts).map(([evidenceId, excerpt]) => ({
      evidenceId,
      excerpt,
    })),
  };

  return {
    executionMode: 'local_deterministic',
    case: {
      id: caseId,
      ownerId,
      title: title.trim() || 'Local Forensic Evidence Check',
      mode: 'live',
      status: 'completed',
      createdAt: now,
      updatedAt: now,
    },
    evidenceItems,
    analysis: {
      id: crypto.randomUUID(),
      caseId,
      ownerId,
      status: 'completed',
      model: 'local-deterministic-parser',
      findings,
      contradictions,
      unknowns,
      createdAt: now,
    },
    extracted,
    artifactExcerpts,
    previewUrls,
  };
}

/**
 * Generates a realistic synthetic sample evidence pack in-browser so users can immediately
 * test live capture, QR/UPI parsing, and end-to-end contradiction detection in one click.
 */
export async function buildSampleScamEvidenceFiles(): Promise<
  Array<{ file: File; presetQrPayload: string | null }>
> {
  const summonsText = [
    'FINAL WARNING — CASE REF #CBI-DEL-2026-4419',
    'From: Cyber Crime Investigation Cell / National Security Services (+91 98110 99482)',
    '',
    'A Non-Bailable Digital Arrest Warrant has been issued against your Aadhaar/PAN.',
    'You are strictly prohibited from disconnecting or informing any family member.',
    'Pay statutory verification security bond of INR 24,500 immediately before 12:00 PM',
    'using the attached official UPI payment QR or transfer to arjun.verma94@okaxis.',
  ].join('\n');

  const textFile = new File([summonsText], 'WhatsApp_Urgent_Summons.txt', {
    type: 'text/plain',
  });

  // Render a clean synthetic payment slip PNG using offscreen canvas (with minimal fallback PNG bytes)
  let pngBlob: Blob;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 480, 360);
      ctx.strokeStyle = '#171614';
      ctx.lineWidth = 4;
      ctx.strokeRect(16, 16, 448, 328);

      ctx.fillStyle = '#C84B1A';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('SAMPLE PAYMENT REQUEST QR (SYNTHETIC)', 40, 56);

      ctx.fillStyle = '#171614';
      ctx.font = '15px monospace';
      ctx.fillText('UPI VPA: arjun.verma94@okaxis', 40, 96);
      ctx.fillText('Payee:   Arjun Verma (Individual)', 40, 122);
      ctx.fillText('Amount:  INR 24,500.00', 40, 148);

      // Draw crisp deterministic finder matrix so the preview image looks like a real QR slip
      const startX = 175;
      const startY = 175;
      const cell = 10;
      for (let r = 0; r < 13; r++) {
        for (let c = 0; c < 13; c++) {
          const isFinder =
            (r < 3 && c < 3) || (r < 3 && c >= 10) || (r >= 10 && c < 3);
          const isPattern = (r * 7 + c * 11) % 3 === 0;
          if (isFinder || isPattern) {
            ctx.fillRect(startX + c * cell, startY + r * cell, cell - 1, cell - 1);
          }
        }
      }

      pngBlob = await new Promise<Blob>((resolve) =>
        canvas.toBlob(
          (b) => resolve(b || new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], { type: 'image/png' })),
          'image/png',
        ),
      );
    } else {
      pngBlob = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], {
        type: 'image/png',
      });
    }
  } else {
    pngBlob = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], {
      type: 'image/png',
    });
  }

  const qrImageFile = new File([pngBlob], 'Sample_Payment_QR_Slip.png', {
    type: 'image/png',
  });

  return [
    { file: textFile, presetQrPayload: null },
    {
      file: qrImageFile,
      presetQrPayload:
        'upi://pay?pa=arjun.verma94@okaxis&pn=Arjun%20Verma&am=24500.00&cu=INR&tn=Verification%20Bond%204419',
    },
  ];
}
