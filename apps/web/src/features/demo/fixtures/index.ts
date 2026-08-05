import {
  CaseSchema,
  EvidenceItemSchema,
  FindingSchema,
  ContradictionSchema,
  AssessmentSchema,
  ReportSchema,
} from '@satark/contracts';
import { DIGITAL_ARREST_DEMO_FIXTURE, DemoFixtureData } from './digitalArrestCase';

export * from './digitalArrestCase';

export function validateDemoFixture(fixture: DemoFixtureData = DIGITAL_ARREST_DEMO_FIXTURE): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  const caseResult = CaseSchema.safeParse(fixture.caseRecord);
  if (!caseResult.success) {
    errors.push(`CaseSchema error: ${caseResult.error.message}`);
  }

  fixture.evidenceItems.forEach((ev, idx) => {
    const evResult = EvidenceItemSchema.safeParse(ev);
    if (!evResult.success) {
      errors.push(`EvidenceItemSchema [${idx}] error: ${evResult.error.message}`);
    }
  });

  fixture.findings.forEach((finding, idx) => {
    const findingResult = FindingSchema.safeParse(finding);
    if (!findingResult.success) {
      errors.push(`FindingSchema [${idx}] error: ${findingResult.error.message}`);
    }
  });

  fixture.contradictions.forEach((contradiction, idx) => {
    const contradictionResult = ContradictionSchema.safeParse(contradiction);
    if (!contradictionResult.success) {
      errors.push(`ContradictionSchema [${idx}] error: ${contradictionResult.error.message}`);
    }
  });

  const assessmentResult = AssessmentSchema.safeParse(fixture.assessment);
  if (!assessmentResult.success) {
    errors.push(`AssessmentSchema error: ${assessmentResult.error.message}`);
  }

  const reportResult = ReportSchema.safeParse(fixture.report);
  if (!reportResult.success) {
    errors.push(`ReportSchema error: ${reportResult.error.message}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
