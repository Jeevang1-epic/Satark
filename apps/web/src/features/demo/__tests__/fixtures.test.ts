import { describe, it, expect } from 'vitest';
import {
  CaseSchema,
  EvidenceItemSchema,
  FindingSchema,
  ContradictionSchema,
  AssessmentSchema,
  ReportSchema,
} from '@satark/contracts';
import { DIGITAL_ARREST_DEMO_FIXTURE, validateDemoFixture } from '../fixtures';

describe('Demo Fixtures Contract Validation', () => {
  it('passes comprehensive validateDemoFixture suite without any errors', () => {
    const result = validateDemoFixture(DIGITAL_ARREST_DEMO_FIXTURE);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('validates case record against CaseSchema', () => {
    const parsed = CaseSchema.safeParse(DIGITAL_ARREST_DEMO_FIXTURE.caseRecord);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.mode).toBe('demo');
      expect(parsed.data.status).toBe('completed');
      expect(parsed.data.title).toContain('Digital Arrest');
    }
  });

  it('validates each evidence item against EvidenceItemSchema', () => {
    expect(DIGITAL_ARREST_DEMO_FIXTURE.evidenceItems.length).toBeGreaterThanOrEqual(4);

    for (const item of DIGITAL_ARREST_DEMO_FIXTURE.evidenceItems) {
      const parsed = EvidenceItemSchema.safeParse(item);
      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.data.sha256).toHaveLength(64);
        expect(parsed.data.storagePath).toBeDefined();
      }
    }
  });

  it('validates each finding against FindingSchema', () => {
    expect(DIGITAL_ARREST_DEMO_FIXTURE.findings.length).toBeGreaterThanOrEqual(3);

    for (const finding of DIGITAL_ARREST_DEMO_FIXTURE.findings) {
      const parsed = FindingSchema.safeParse(finding);
      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.data.severity).toBeDefined();
        expect(parsed.data.sourceRefs.length).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('validates each contradiction against ContradictionSchema and detects CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH', () => {
    expect(DIGITAL_ARREST_DEMO_FIXTURE.contradictions.length).toBeGreaterThanOrEqual(2);

    const identityMismatch = DIGITAL_ARREST_DEMO_FIXTURE.contradictions.find(
      (c) => c.ruleCode === 'CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH',
    );
    expect(identityMismatch).toBeDefined();
    expect(identityMismatch?.severity).toBe('critical');

    for (const c of DIGITAL_ARREST_DEMO_FIXTURE.contradictions) {
      const parsed = ContradictionSchema.safeParse(c);
      expect(parsed.success).toBe(true);
    }
  });

  it('validates assessment against AssessmentSchema with clear factor breakdown and unknowns', () => {
    const parsed = AssessmentSchema.safeParse(DIGITAL_ARREST_DEMO_FIXTURE.assessment);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.riskLevel).toBe('high_risk_pause');
      expect(parsed.data.factorBreakdown.length).toBeGreaterThanOrEqual(3);
      expect(parsed.data.unknowns).toBeDefined();
      expect(parsed.data.unknowns?.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('validates report against ReportSchema', () => {
    const parsed = ReportSchema.safeParse(DIGITAL_ARREST_DEMO_FIXTURE.report);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.sections.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('contains essential protective safe actions including 1930 Cyber Helpline', () => {
    expect(DIGITAL_ARREST_DEMO_FIXTURE.safeActions.length).toBeGreaterThanOrEqual(4);

    const helpline = DIGITAL_ARREST_DEMO_FIXTURE.safeActions.find((a) =>
      a.instruction.includes('1930'),
    );
    expect(helpline).toBeDefined();
    expect(helpline?.priority).toBe('reporting');
  });
});
