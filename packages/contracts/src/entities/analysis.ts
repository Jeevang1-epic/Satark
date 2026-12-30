import { z } from 'zod';
import { FindingSchema } from './finding.js';
import { ContradictionSchema } from './contradiction.js';

export const AnalysisStatusSchema = z.enum(['completed', 'failed']);
export type AnalysisStatus = z.infer<typeof AnalysisStatusSchema>;

export const AnalysisSchema = z.object({
  id: z.string().uuid(),
  caseId: z.string().uuid(),
  ownerId: z.string().uuid(),
  status: AnalysisStatusSchema,
  model: z.string().nullable().optional(),
  findings: z.array(FindingSchema),
  contradictions: z.array(ContradictionSchema),
  unknowns: z.array(z.string()),
  createdAt: z.string().datetime(),
});

export type Analysis = z.infer<typeof AnalysisSchema>;

export const ArtifactExcerptSchema = z.object({
  evidenceId: z.string(),
  excerpt: z.string(),
});

export type ArtifactExcerpt = z.infer<typeof ArtifactExcerptSchema>;

export const StructuredExtractedEvidenceSchema = z.object({
  claimedOrganizations: z.array(z.string()).default([]),
  claimedPersons: z.array(z.string()).default([]),
  phoneNumbers: z.array(z.string()).default([]),
  paymentAmounts: z.array(z.string()).default([]),
  deadlines: z.array(z.string()).default([]),
  coercionLanguage: z.array(z.string()).default([]),
  paymentBeneficiary: z.string().nullable().optional(),
  upiVpa: z.string().nullable().optional(),
  statedAuthority: z.string().nullable().optional(),
  summary: z.string(),
  unknowns: z.array(z.string()).default([]),
  artifactExcerpts: z.array(ArtifactExcerptSchema).optional().default([]),
});

export type StructuredExtractedEvidence = z.infer<typeof StructuredExtractedEvidenceSchema>;
