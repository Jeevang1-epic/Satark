import { z } from 'zod';
import { SourceRefSchema, FindingSeveritySchema } from './finding.js';

export const ContradictionRuleCodeSchema = z.enum([
  'CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH',
  'PAYMENT_AMOUNT_CONFLICT',
  'PAYMENT_DEADLINE_COERCION',
  'AUTHORITY_SEAL_IRREGULARITY',
  'CALLER_ID_SPOOF_MISMATCH',
  'ACCOUNT_NUMBER_DISCREPANCY',
  'DOMAIN_NAME_IMPERSONATION',
  'VOICE_CLAIM_DOCUMENT_CONFLICT',
  'GEOGRAPHIC_JURISDICTION_MISMATCH',
  'UNVERIFIED_QR_PAYLOAD_TAMPERING',
]);

export type ContradictionRuleCode = z.infer<typeof ContradictionRuleCodeSchema>;

export const ContradictionSchema = z.object({
  id: z.string().uuid(),
  caseId: z.string().uuid(),
  ruleCode: ContradictionRuleCodeSchema,
  explanation: z.string(),
  severity: FindingSeveritySchema,
  leftRef: SourceRefSchema.optional(),
  rightRef: SourceRefSchema.optional(),
  createdAt: z.string().datetime(),
});

export type Contradiction = z.infer<typeof ContradictionSchema>;
