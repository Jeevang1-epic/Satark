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
    (e) => e.modality === 'text' || e.modality === 'image' || e.modality === 'pdf',
  );
  const paymentEvidenceItem =
    evidenceItems.find((e) => e.id === qrEvidenceId) ||
    evidenceItems.find((e) => e.modality === 'qr' || e.modality === 'image');

  const now = new Date().toISOString();

  // Rule: CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH
  // Triggers ONLY when:
  // 1. One source claims an organization or authority
  // 2. A payment source identifies a person or private beneficiary / personal VPA
  // 3. Both values are actually present
  if (claimedAuthorityStr && (paymentBeneficiaryName || paymentVpa)) {
    const isBeneficiaryDivergent =
      !paymentBeneficiaryName ||
      !claimedAuthorityStr.toLowerCase().includes(paymentBeneficiaryName.toLowerCase());

    if (isBeneficiaryDivergent) {
      contradictions.push({
        id: crypto.randomUUID(),
        caseId: evidenceItems[0]?.caseId || crypto.randomUUID(),
        ruleCode: 'CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH',
        explanation:
          'The claimed authority and payment beneficiary do not match. High risk — pause before paying.',
        severity: 'critical',
        leftRef: {
          evidenceId: authorityEvidenceItem?.id || evidenceItems[0]?.id || crypto.randomUUID(),
          sourceType: authorityEvidenceItem?.modality || 'image',
          fieldAnchor: 'claimedAgency',
          accessibleLabel: `Claimed Authority: ${claimedAuthorityStr}`,
          extractionMethod: 'ai',
          qualityLabel: 'verified',
        },
        rightRef: {
          evidenceId: paymentEvidenceItem?.id || evidenceItems[0]?.id || crypto.randomUUID(),
          sourceType: paymentEvidenceItem?.modality || 'qr',
          fieldAnchor: 'vpa',
          accessibleLabel: `Payment Beneficiary: ${paymentBeneficiaryName || 'Private Beneficiary'}${paymentVpa ? ` (${paymentVpa})` : ''}`,
          extractionMethod: paymentEvidenceItem?.clientQrPayload ? 'deterministic' : 'ai',
          qualityLabel: 'verified',
        },
        createdAt: now,
      });
    }
  }

  return contradictions;
}
