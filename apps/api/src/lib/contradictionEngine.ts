import crypto from 'crypto';
import {
  StructuredExtractedEvidence,
  Contradiction,
  EvidenceItem,
  UpiPayload,
  parseUpiUri,
} from '@satark/contracts';

/**
 * Runs deterministic rule-based contradiction analysis across validated extracted facts.
 */
export function evaluateDeterministicContradictions(
  extracted: StructuredExtractedEvidence,
  evidenceItems: EvidenceItem[],
): Contradiction[] {
  const contradictions: Contradiction[] = [];

  // Check for Claimed Authority
  const claimedOrg = extracted.claimedOrganizations[0] || extracted.statedAuthority;
  const claimedPerson = extracted.claimedPersons[0];
  const claimedAuthorityStr =
    claimedOrg || (claimedPerson ? `Official representing ${claimedPerson}` : null);

  // Check for Payment Beneficiary from QR payloads or Gemini extraction
  let paymentBeneficiaryName: string | null = extracted.paymentBeneficiary || null;
  let paymentVpa: string | null = extracted.upiVpa || null;
  let qrEvidenceId: string | undefined = undefined;

  // Inspect client-side decoded QR payloads on evidence items
  for (const item of evidenceItems) {
    if (item.clientQrPayload) {
      qrEvidenceId = item.id;
      const parsedUpi: UpiPayload | null = parseUpiUri(item.clientQrPayload);
      if (parsedUpi) {
        if (!paymentBeneficiaryName && parsedUpi.pn) {
          paymentBeneficiaryName = parsedUpi.pn;
        }
        if (!paymentVpa && parsedUpi.pa) {
          paymentVpa = parsedUpi.pa;
        }
      }
    }
  }

  const authorityEvidenceItem = evidenceItems.find(
    (e) => e.modality === 'text' || e.modality === 'image' || e.modality === 'pdf' || e.kind === 'text' || e.kind === 'image' || e.kind === 'pdf',
  );
  const paymentEvidenceItem =
    evidenceItems.find((e) => e.id === qrEvidenceId) ||
    evidenceItems.find((e) => e.modality === 'qr' || e.kind === 'qr' || e.modality === 'image' || e.kind === 'image');
  const coercionEvidenceItem =
    evidenceItems.find((e) => e.modality === 'audio' || e.kind === 'audio') ||
    authorityEvidenceItem ||
    evidenceItems[0];

  const caseId = evidenceItems[0]?.caseId || crypto.randomUUID();
  const now = new Date().toISOString();

  // Rule 1: CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH
  if (claimedAuthorityStr && (paymentBeneficiaryName || paymentVpa)) {
    const isBeneficiaryDivergent =
      !paymentBeneficiaryName ||
      !claimedAuthorityStr.toLowerCase().includes(paymentBeneficiaryName.toLowerCase());

    if (isBeneficiaryDivergent) {
      contradictions.push({
        id: crypto.randomUUID(),
        caseId,
        ruleCode: 'CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH',
        explanation:
          'The claimed authority and payment beneficiary do not match. High risk — pause before paying.',
        severity: 'critical',
        leftRef: {
          evidenceId: authorityEvidenceItem?.id || evidenceItems[0]?.id || crypto.randomUUID(),
          sourceType: authorityEvidenceItem?.modality || authorityEvidenceItem?.kind || 'image',
          fieldAnchor: 'claimedAgency',
          accessibleLabel: claimedAuthorityStr,
          extractionMethod: 'ai',
          qualityLabel: 'verified',
        },
        rightRef: {
          evidenceId: paymentEvidenceItem?.id || evidenceItems[0]?.id || crypto.randomUUID(),
          sourceType: paymentEvidenceItem?.modality || paymentEvidenceItem?.kind || 'qr',
          fieldAnchor: 'vpa',
          accessibleLabel: `${paymentBeneficiaryName || 'Private Beneficiary'}${paymentVpa ? ` (${paymentVpa})` : ''}`,
          extractionMethod: paymentEvidenceItem?.clientQrPayload ? 'deterministic' : 'ai',
          qualityLabel: 'verified',
        },
        createdAt: now,
      });
    }
  }

  // Rule 2: PAYMENT_DEADLINE_COERCION
  if (
    extracted.coercionLanguage.length > 0 &&
    extracted.deadlines.length > 0 &&
    (extracted.paymentAmounts.length > 0 || Boolean(paymentVpa || paymentBeneficiaryName))
  ) {
    contradictions.push({
      id: crypto.randomUUID(),
      caseId,
      ruleCode: 'PAYMENT_DEADLINE_COERCION',
      explanation: `Coercive threats (${extracted.coercionLanguage[0]}) paired with urgent deadline (${extracted.deadlines[0]}) to force immediate payment. Official legal proceedings do not demand instant chat/UPI settlements under threat of arrest.`,
      severity: 'high',
      leftRef: {
        evidenceId: authorityEvidenceItem?.id || evidenceItems[0]?.id || crypto.randomUUID(),
        sourceType: authorityEvidenceItem?.modality || authorityEvidenceItem?.kind || 'text',
        fieldAnchor: 'deadline',
        accessibleLabel: `Urgent Deadline: ${extracted.deadlines[0]}`,
        extractionMethod: 'deterministic',
        qualityLabel: 'verified',
      },
      rightRef: {
        evidenceId: coercionEvidenceItem?.id || evidenceItems[0]?.id || crypto.randomUUID(),
        sourceType: coercionEvidenceItem?.modality || coercionEvidenceItem?.kind || 'audio',
        fieldAnchor:
          (coercionEvidenceItem?.modality || coercionEvidenceItem?.kind) === 'audio'
            ? 'audioCoercion'
            : 'deadline',
        accessibleLabel: `Coercion Signal: ${extracted.coercionLanguage[0]}`,
        extractionMethod: 'ai',
        qualityLabel: 'high_confidence',
      },
      createdAt: now,
    });
  }

  return contradictions;
}
