import { z } from 'zod';

export const RiskLevelSchema = z.enum([
  'low_concern',
  'caution',
  'high_risk_pause',
  'insufficient_evidence',
]);

export type RiskLevel = z.infer<typeof RiskLevelSchema>;

export const FactorScoreSchema = z.object({
  factorName: z.string(),
  weight: z.number(),
  direction: z.enum(['risk_increasing', 'risk_mitigating']),
  explanation: z.string(),
  sourceEvidenceIds: z.array(z.string().uuid()),
});

export type FactorScore = z.infer<typeof FactorScoreSchema>;

export const AssessmentSchema = z.object({
  id: z.string().uuid(),
  caseId: z.string().uuid(),
  riskLevel: RiskLevelSchema,
  summary: z.string(),
  factorBreakdown: z.array(FactorScoreSchema),
  unknowns: z.array(z.string()),
  createdAt: z.string().datetime(),
});

export type Assessment = z.infer<typeof AssessmentSchema>;
