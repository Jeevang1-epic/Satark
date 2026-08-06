import { describe, it, expect } from 'vitest';
import { evaluateDeterministicContradictions } from '../contradictionEngine.js';
import type { StructuredExtractedEvidence, EvidenceItem } from '@satark/contracts';

describe('Deterministic Contradiction Engine', () => {
  it('triggers CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH when authority claims Delhi Police and beneficiary is private individual', () => {
    const extracted: StructuredExtractedEvidence = {
      claimedOrganizations: ['Delhi Police Cyber Crime Branch'],
      claimedPersons: ['DSP Ramesh Sharma'],
      phoneNumbers: ['+91 98765 43210'],
      paymentAmounts: ['INR 50,000'],
      deadlines: ['15 minutes'],
      coercionLanguage: ['digital arrest warrant issued'],
      paymentBeneficiary: 'Ravi Kumar',
      upiVpa: 'ravi.kumar1992@okicici',
      statedAuthority: 'Section 144 Notice',
      summary: 'Caller demands immediate payment to personal UPI under threat of arrest.',
      unknowns: [],
    };

    const evidenceItems: EvidenceItem[] = [
      {
        id: '11111111-1111-1111-1111-111111111111',
        caseId: '00000000-0000-0000-0000-000000000000',
        kind: 'text',
        originalName: 'whatsapp_notice.txt',
        mimeType: 'text/plain',
        byteSize: 1024,
        sha256: 'a'.repeat(64),
        createdAt: new Date().toISOString(),
      },
      {
        id: '22222222-2222-2222-2222-222222222222',
        caseId: '00000000-0000-0000-0000-000000000000',
        kind: 'qr',
        originalName: 'payment_qr.png',
        mimeType: 'image/png',
        byteSize: 2048,
        sha256: 'b'.repeat(64),
        clientQrPayload: 'upi://pay?pa=ravi.kumar1992@okicici&pn=Ravi%20Kumar&am=50000&cu=INR',
        createdAt: new Date().toISOString(),
      },
    ];

    const contradictions = evaluateDeterministicContradictions(extracted, evidenceItems);

    expect(contradictions).toHaveLength(1);
    const rule = contradictions[0]!;
    expect(rule.ruleCode).toBe('CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH');
    expect(rule.severity).toBe('critical');
    expect(rule.explanation).toContain(
      'The claimed authority and payment beneficiary do not match',
    );
    expect(rule.leftRef?.evidenceId).toBe('11111111-1111-1111-1111-111111111111');
    expect(rule.rightRef?.evidenceId).toBe('22222222-2222-2222-2222-222222222222');
  });

  it('does not trigger mismatch when no authority is claimed or payment beneficiary is absent', () => {
    const extracted: StructuredExtractedEvidence = {
      claimedOrganizations: [],
      claimedPersons: [],
      phoneNumbers: [],
      paymentAmounts: [],
      deadlines: [],
      coercionLanguage: [],
      paymentBeneficiary: null,
      upiVpa: null,
      statedAuthority: null,
      summary: 'General inquiry with no demands.',
      unknowns: [],
    };

    const evidenceItems: EvidenceItem[] = [];
    const contradictions = evaluateDeterministicContradictions(extracted, evidenceItems);
    expect(contradictions).toHaveLength(0);
  });
});
